import { useState } from "react";
import type { FormEvent } from "react";
import {
  signIn,
  signUp,
  validateEmail,
  validateName,
  validatePassword,
  type AuthUser,
} from "../lib/auth";

type Mode = "login" | "signup";

interface AuthPageProps {
  initialMode?: Mode;
  onSuccess: (user: AuthUser) => void;
  onSwitch: (mode: Mode) => void;
}

const inputBase =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 outline-none transition focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20";

export default function AuthPage({
  initialMode = "login",
  onSuccess,
  onSwitch,
}: AuthPageProps) {
  const isLogin = initialMode === "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const resetErrors = () => {
    setFieldErrors({});
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    resetErrors();

    const errors: Record<string, string> = {};
    if (!isLogin) {
      const nameErr = validateName(name);
      if (nameErr) errors.name = nameErr;
    }
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    const pwErr = validatePassword(password);
    if (pwErr) errors.password = pwErr;
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setBusy(true);
    // Timeout keeps the button's busy state perceptible (no real network).
    window.setTimeout(() => {
      const result = isLogin
        ? signIn(email, password)
        : signUp(name, email, password);
      setBusy(false);
      if (result.error) {
        setFormError(result.error);
      } else if (result.user) {
        onSuccess(result.user);
      }
    }, 300);
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-accent-600 via-accent-500 to-accent-700 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold backdrop-blur">
            F
          </div>
          <span className="text-lg font-semibold tracking-tight">Flashcards</span>
        </div>
        <div>
          <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight">
            Study smarter,
            <br />
            remember longer.
          </h1>
          <p className="mt-4 max-w-sm text-accent-100">
            Create decks, flip through cards, and track what you know — all in
            one focused place.
          </p>
        </div>
        <p className="text-sm text-accent-200">
          Your data stays on this device.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-1 items-center justify-center px-4 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-600 text-lg font-bold text-white">
              F
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              Flashcards
            </span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isLogin
              ? "Sign in to continue studying."
              : "A few seconds and you're ready to study."}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {!isLogin && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  className={inputBase}
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                />
                {fieldErrors.name && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {fieldErrors.name}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                className={inputBase}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="text-xs font-semibold text-accent-600 hover:text-accent-700"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="auth-password"
                type={showPw ? "text" : "password"}
                autoComplete={isLogin ? "current-password" : "new-password"}
                className={inputBase}
                placeholder={
                  isLogin ? "Your password" : "At least 6 characters"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
              />
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn btn-primary w-full justify-center py-3 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy
                ? isLogin
                  ? "Signing in…"
                  : "Creating account…"
                : isLogin
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isLogin ? "New to Flashcards?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                resetErrors();
                onSwitch(isLogin ? "signup" : "login");
              }}
              className="font-semibold text-accent-600 hover:text-accent-700"
            >
              {isLogin ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
