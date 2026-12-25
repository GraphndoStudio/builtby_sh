"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";

type AuthMode = "sign-in" | "register";

export default function AdminLoginPage() {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [setupLoaded, setSetupLoaded] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadSetupStatus() {
      setStatus("Checking admin setup...");
      setIsError(false);
      try {
        const response = await fetch("/api/admin/setup", { cache: "no-store" });
        const data = (await response.json()) as { registered?: boolean };
        if (!active) return;

        const isRegistered = Boolean(data.registered);
        setRegistered(isRegistered);
        setMode(isRegistered ? "sign-in" : "register");
        setStatus(
          isRegistered
            ? "Sign in with your admin email and password."
            : "First-time setup — create your admin email and password.",
        );
      } catch {
        if (active) {
          setIsError(true);
          setStatus("Could not check setup status. Refresh and try again.");
        }
      } finally {
        if (active) setSetupLoaded(true);
      }
    }

    void loadSetupStatus();
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setupLoaded || submitting) return;

    setSubmitting(true);
    setIsError(false);

    try {
      if (mode === "register") {
        setStatus("Creating admin account...");

        const response = await fetch("/api/admin/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, confirmPassword }),
        });

        if (!response.ok) {
          const data = (await response.json()) as { message?: string };
          setIsError(true);
          setStatus(data.message ?? "Could not register.");
          return;
        }

        setStatus("Account created. Redirecting to Content Studio...");
        window.location.href = "/admin";
        return;
      }

      setStatus("Signing in...");

      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        if (response.status === 409) {
          setRegistered(false);
          setMode("register");
        }
        setIsError(true);
        setStatus(data.message ?? "Invalid credentials.");
        return;
      }

      setStatus("Signed in. Redirecting...");
      window.location.href = "/admin";
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#0A0A0A] text-[#F5F5F5]">
      {/* Subtle Swiss vertical hairline grid */}
      <div
        className="pointer-events-none fixed inset-0 hidden md:block"
        aria-hidden="true"
      >
        <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/[0.04]" />
        <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/[0.04]" />
      </div>

      {/* Top Brand Bar */}
      <header className="relative z-10 border-b border-white/[0.08] px-6 py-4 md:px-10">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-2 w-2 bg-[#FF4D2A]" />
            <span className="font-display text-sm font-bold uppercase tracking-[0.06em] text-[#F5F5F5]">
              BUILTBYSH
            </span>
          </Link>
          <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#888888]">
            Content Studio / Auth
          </span>
        </div>
      </header>

      {/* Center Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12">
        <form
          onSubmit={(e) => void onSubmit(e)}
          className="w-full max-w-md border border-white/[0.1] bg-[#111111] p-7 md:p-9"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#FF4D2A]" />
              <span className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D2A]">
                {mode === "register" ? "One-Time Setup" : "Secure Access"}
              </span>
            </div>
            {!registered && setupLoaded && (
              <button
                type="button"
                onClick={() =>
                  setMode((current) =>
                    current === "register" ? "sign-in" : "register",
                  )
                }
                className="font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#888888] hover:text-[#F5F5F5]"
              >
                {mode === "register" ? "Sign In?" : "Register?"}
              </button>
            )}
          </div>

          <div className="mt-6">
            <h1 className="font-display text-3xl font-bold uppercase tracking-[-0.03em] text-[#F5F5F5]">
              {mode === "register" ? (
                <>
                  Create{" "}
                  <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                    admin
                  </span>
                </>
              ) : (
                <>
                  Admin{" "}
                  <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                    login
                  </span>
                </>
              )}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">
              {mode === "register"
                ? "Set your email and password once to lock down your portfolio Content Studio."
                : "Sign in to manage sections, projects, skills, and drag-and-drop media."}
            </p>
          </div>

          <div className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <label className="block font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@domain.com"
                required
                className="w-full border border-white/12 bg-[#0A0A0A] px-3.5 py-3 text-sm text-[#F5F5F5] placeholder-[#555555] transition-colors focus:border-[#FF4D2A] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={
                  mode === "register" ? "Minimum 8 characters" : "Enter password"
                }
                required
                className="w-full border border-white/12 bg-[#0A0A0A] px-3.5 py-3 text-sm text-[#F5F5F5] placeholder-[#555555] transition-colors focus:border-[#FF4D2A] focus:outline-none"
              />
            </div>

            {mode === "register" && (
              <div className="space-y-1.5">
                <label className="block font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter password"
                  required
                  className="w-full border border-white/12 bg-[#0A0A0A] px-3.5 py-3 text-sm text-[#F5F5F5] placeholder-[#555555] transition-colors focus:border-[#FF4D2A] focus:outline-none"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!setupLoaded || submitting}
            className="mt-7 flex w-full items-center justify-center gap-2 bg-[#FF4D2A] px-5 py-3.5 font-mono-label text-xs font-semibold uppercase tracking-[0.2em] text-[#0A0A0A] transition-colors hover:bg-[#F5F5F5] disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>
                  {mode === "register" ? "Create Admin & Enter" : "Sign In"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          {status && (
            <p
              className={`mt-4 font-mono-label text-[11px] leading-relaxed ${
                isError ? "text-red-400" : "text-[#A3A3A3]"
              }`}
            >
              {status}
            </p>
          )}
        </form>
      </main>

      {/* Bottom Bar */}
      <footer className="relative z-10 border-t border-white/[0.08] px-6 py-4 md:px-10">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#666666]">
          <span>BUILTBYSH — Content Studio</span>
          <Link href="/" className="hover:text-[#FF4D2A] transition-colors">
            ← Back to Site
          </Link>
        </div>
      </footer>
    </div>
  );
}
