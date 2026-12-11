"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "phone" | "email";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<AuthMode>("phone");
  const [phone, setPhone] = useState("+251");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetFeedback = () => {
    setMessage(null);
    setError(null);
  };

  // 1. Google OAuth
  const handleGoogleSignIn = async () => {
    resetFeedback();
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  // 2. Phone OTP (Send & Verify)
  const handleSendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    setLoading(true);

    const formattedPhone = phone.trim().startsWith("+")
      ? phone.trim()
      : `+${phone.trim()}`;

    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setOtpSent(true);
      setMessage(`Verification code sent to ${formattedPhone}`);
    }
  };

  const handleVerifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    setLoading(true);

    const formattedPhone = phone.trim().startsWith("+")
      ? phone.trim()
      : `+${phone.trim()}`;

    const { error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: otp.trim(),
      type: "sms",
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  // 3. Email Magic Link
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    setLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setMessage("Check your email for the sign-in link!");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-sm space-y-5">
        <div>
          <h1 className="text-xl font-semibold">Abyssinia Creator Awards</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Sign in to vote, manage entries, or access your tickets.
          </p>
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Continue with Google
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-zinc-800" />
          <span className="mx-3 text-xs uppercase text-zinc-500">or</span>
          <div className="flex-grow border-t border-zinc-800" />
        </div>

        {/* Mode Switcher: Phone vs Email */}
        <div className="grid grid-cols-2 rounded-lg bg-zinc-900 p-1 text-sm">
          <button
            type="button"
            onClick={() => {
              setMode("phone");
              setOtpSent(false);
              resetFeedback();
            }}
            className={`rounded-md py-1.5 font-medium transition ${
              mode === "phone"
                ? "bg-white text-black"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Phone OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("email");
              resetFeedback();
            }}
            className={`rounded-md py-1.5 font-medium transition ${
              mode === "email"
                ? "bg-white text-black"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Email Link
          </button>
        </div>

        {/* Phone OTP Form */}
        {mode === "phone" && !otpSent && (
          <form onSubmit={handleSendPhoneOtp} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Phone number (+251 for Ethiopia or +1/+44/etc. for diaspora)
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251911234567"
                className="w-full rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-200 disabled:opacity-50"
            >
              {loading ? "Sending code..." : "Send SMS code"}
            </button>
          </form>
        )}

        {mode === "phone" && otpSent && (
          <form onSubmit={handleVerifyPhoneOtp} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Enter 6-digit SMS code sent to {phone}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full rounded-lg border border-zinc-700 bg-black px-3 py-2 text-center text-lg tracking-widest text-white focus:border-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-200 disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Sign in"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp("");
                resetFeedback();
              }}
              className="w-full text-xs text-zinc-400 hover:text-white"
            >
              Change phone number
            </button>
          </form>
        )}

        {/* Email Magic Link Form */}
        {mode === "email" && (
          <form onSubmit={handleEmailSignIn} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-200 disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send magic link"}
            </button>
          </form>
        )}

        {message && <p className="text-sm text-emerald-400">{message}</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
    </main>
  );
}