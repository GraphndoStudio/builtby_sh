import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { list, put } from "@vercel/blob";
import type { CatalogueDatabase } from "@/types/catalogue";

const BLOB_PATH = "portfolio/content/catalogue.json";
const LOCAL_PATH = path.join(process.cwd(), "data", "catalogue.json");

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export const defaultCatalogueDatabase: CatalogueDatabase = {
  activeId: null,
  items: [],
};

export async function getCatalogueDatabase(): Promise<CatalogueDatabase> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({ prefix: BLOB_PATH, limit: 20 });
      if (blobs.length) {
        const latest = blobs.sort(
          (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime(),
        )[0];
        const res = await fetch(`${latest.url}?v=${latest.uploadedAt.getTime()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          return (await res.json()) as CatalogueDatabase;
        }
      }
    } catch {
      // fall through to local
    }
  }

  try {
    const raw = await readFile(LOCAL_PATH, "utf-8");
    return JSON.parse(raw) as CatalogueDatabase;
  } catch {
    return defaultCatalogueDatabase;
  }
}

export async function saveCatalogueDatabase(
  db: CatalogueDatabase,
): Promise<CatalogueDatabase> {
  if (hasBlobToken()) {
    await put(BLOB_PATH, JSON.stringify(db, null, 2), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  }
  if (!hasBlobToken() || process.env.VERCEL !== "1") {
    await mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await writeFile(LOCAL_PATH, JSON.stringify(db, null, 2), "utf-8");
  }
  return db;
}
