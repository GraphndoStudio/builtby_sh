import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";
import { list, put } from "@vercel/blob";
import { cookies } from "next/headers";

const INVOICE_COOKIE_NAME = "bbsh_invoice_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const IS_SECURE_COOKIE =
  process.env.ADMIN_COOKIE_SECURE === "true" ||
  process.env.NODE_ENV === "production";

const AUTH_BLOB_PATH = "portfolio/content/invoice-auth.json";
const LOCAL_AUTH_PATH = path.join(process.cwd(), "data", "invoice-auth.json");

const ITERATIONS = 210_000;
const KEY_LEN = 64;
const MIN_PASSWORD_LENGTH = 6;

interface StoredInvoiceAuth {
  loginId: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

function getSecret() {
  return (
    process.env.INVOICE_SESSION_SECRET ??
    process.env.ADMIN_SESSION_SECRET ??
    "graphndo-invoice-secret-change-me"
  );
}

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function normalizeId(input: string) {
  return input.trim().toLowerCase();
}

function hashPassword(password: string, salt: string) {
  return pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, "sha512").toString("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

async function readStored(): Promise<StoredInvoiceAuth | null> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({ prefix: AUTH_BLOB_PATH, limit: 20 });
      if (blobs.length) {
        const latest = blobs.sort(
          (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime(),
        )[0];
        const res = await fetch(`${latest.url}?v=${latest.uploadedAt.getTime()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          return (await res.json()) as StoredInvoiceAuth;
        }
      }
    } catch {
      // fall through to local
    }
  }

  try {
    const raw = await readFile(LOCAL_AUTH_PATH, "utf-8");
    return JSON.parse(raw) as StoredInvoiceAuth;
  } catch {
    return null;
  }
}

async function saveStored(record: StoredInvoiceAuth) {
  if (hasBlobToken()) {
    await put(AUTH_BLOB_PATH, JSON.stringify(record, null, 2), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  }
  if (!hasBlobToken() || process.env.VERCEL !== "1") {
    await mkdir(path.dirname(LOCAL_AUTH_PATH), { recursive: true });
    await writeFile(LOCAL_AUTH_PATH, JSON.stringify(record, null, 2), "utf-8");
  }
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

function createToken(loginId: string) {
  const payload = Buffer.from(
    JSON.stringify({
      loginId: normalizeId(loginId),
      expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token: string | undefined) {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as {
      loginId?: string;
      expiresAt?: number;
    };
    if (!decoded.loginId || !decoded.expiresAt || Date.now() > decoded.expiresAt) {
      return null;
    }
    return decoded.loginId;
  } catch {
    return null;
  }
}

export async function hasInvoiceCredentials() {
  return Boolean(await readStored());
}

export async function registerInvoiceCredentials(loginId: string, password: string) {
  const existing = await readStored();
  if (existing) {
    return { ok: false as const, message: "Invoice Studio ID is already registered." };
  }
  const cleanId = normalizeId(loginId);
  if (cleanId.length < 3) {
    return { ok: false as const, message: "Login ID must be at least 3 characters." };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false as const,
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }
  const now = new Date().toISOString();
  const salt = randomBytes(16).toString("hex");
  await saveStored({
    loginId: cleanId,
    passwordSalt: salt,
    passwordHash: hashPassword(password, salt),
    createdAt: now,
    updatedAt: now,
  });
  return { ok: true as const, loginId: cleanId };
}

export async function verifyInvoiceCredentials(loginId: string, password: string) {
  const stored = await readStored();
  if (!stored) return false;
  if (normalizeId(loginId) !== stored.loginId) return false;
  return safeEqual(hashPassword(password, stored.passwordSalt), stored.passwordHash);
}

export async function updateInvoiceCredentials(
  currentPassword: string,
  nextLoginId: string,
  nextPassword: string,
) {
  const stored = await readStored();
  if (!stored) return { ok: false as const, message: "Not registered yet." };
  if (!safeEqual(hashPassword(currentPassword, stored.passwordSalt), stored.passwordHash)) {
    return { ok: false as const, message: "Current password is incorrect." };
  }
  const cleanId = normalizeId(nextLoginId || stored.loginId);
  if (nextPassword && nextPassword.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false as const,
      message: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }
  const salt = nextPassword ? randomBytes(16).toString("hex") : stored.passwordSalt;
  const hash = nextPassword ? hashPassword(nextPassword, salt) : stored.passwordHash;
  await saveStored({
    loginId: cleanId,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: stored.createdAt,
    updatedAt: new Date().toISOString(),
  });
  return { ok: true as const, loginId: cleanId };
}

export async function isInvoiceAuthenticated() {
  const store = await cookies();
  const loginId = verifyToken(store.get(INVOICE_COOKIE_NAME)?.value);
  if (!loginId) return false;
  const stored = await readStored();
  return Boolean(stored && stored.loginId === loginId);
}

export async function setInvoiceSessionCookie(loginId: string) {
  const store = await cookies();
  store.set({
    name: INVOICE_COOKIE_NAME,
    value: createToken(loginId),
    httpOnly: true,
    secure: IS_SECURE_COOKIE,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearInvoiceSessionCookie() {
  const store = await cookies();
  store.set({
    name: INVOICE_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: IS_SECURE_COOKIE,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
