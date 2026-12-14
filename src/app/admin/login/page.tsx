"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { createBrowserSupabaseClient } from "@/frontend/lib/supabase-browser";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMfa = searchParams.get("mfa");
  const idleReason = searchParams.get("reason") === "idle";

  const [step, setStep] = useState<"credentials" | "mfa-setup" | "mfa-verify">(
    initialMfa === "setup"
      ? "mfa-setup"
      : initialMfa === "verify"
        ? "mfa-verify"
        : "credentials"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (step !== "mfa-setup" && step !== "mfa-verify") return;
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    const supabase = createBrowserSupabaseClient();
    const prepareMfa = async () => {
      if (step === "mfa-verify") {
        const { data } = await supabase.auth.mfa.listFactors();
        const verified = data?.totp?.find((f) => f.status === "verified");
        if (verified) setFactorId(verified.id);
      } else if (step === "mfa-setup") {
        const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: "Money Maharaj Authenticator",
        });
        if (!enrollErr && data) {
          setFactorId(data.id);
          setQrCode(data.totp.qr_code);
          setSecret(data.totp.secret);
        }
      }
    };
    void prepareMfa();
  }, [step]);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        mfaState?: "ok" | "setup" | "verify";
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Login failed");
        return;
      }

      if (data.mfaState === "setup") {
        setStep("mfa-setup");
        return;
      }
      if (data.mfaState === "verify") {
        setStep("mfa-verify");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error during sign-in");
    } finally {
      setBusy(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) {
      setError("Authenticator factor unavailable");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: verifyErr } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: totpCode.trim(),
      });
      if (verifyErr) {
        setError("Invalid authenticator code. Please try again.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("MFA verification failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-warm-white px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-gold/35 bg-surface p-8 shadow-gold-soft">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-alt text-gold">
            {step === "credentials" ? (
              <Lock className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </span>
          <div>
            <h1 className="font-heading text-xl font-bold text-navy">
              Money Maharaj Admin
            </h1>
            <p className="text-xs text-muted-slate">
              {step === "credentials"
                ? "Authorized staff sign-in"
                : "Two-Factor Authentication (TOTP)"}
            </p>
          </div>
        </div>

        {idleReason ? (
          <p className="mt-4 rounded-xl border border-gold/30 bg-cream-alt p-3 text-xs font-medium text-navy">
            You were signed out automatically after 30 minutes of inactivity.
          </p>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}

        {step === "credentials" ? (
          <form onSubmit={handleCredentialsSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-navy"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-navy"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-xl bg-btn-primary text-sm font-semibold text-on-btn-primary transition-colors hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {busy ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaSubmit} className="mt-6 space-y-4">
            {step === "mfa-setup" && qrCode ? (
              <div className="space-y-3 rounded-2xl border border-gold/25 bg-warm-white p-4 text-center">
                <p className="text-xs font-medium text-navy-soft">
                  Scan this QR code in Google Authenticator / Authy:
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrCode}
                  alt="TOTP MFA QR Code"
                  className="mx-auto h-40 w-40 rounded-xl bg-white p-2"
                />
                {secret ? (
                  <p className="break-all text-[11px] text-muted-slate">
                    Manual key: {secret}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div>
              <label
                htmlFor="totp-code"
                className="block text-xs font-semibold text-navy"
              >
                6-digit Authenticator Code
              </label>
              <input
                id="totp-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-center font-mono text-lg tracking-widest text-navy outline-none focus:border-gold"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-xl bg-green text-sm font-semibold text-on-green transition-colors hover:bg-green/90 disabled:opacity-50 cursor-pointer"
            >
              {busy ? "Verifying..." : "Verify & Enter Dashboard"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-warm-white text-sm text-navy">
          Loading...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
