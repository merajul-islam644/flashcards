import { useState } from "react";
import type { AuthUser } from "../lib/auth";
import { updateProfile, validateName, validateEmail, updatePassword } from "../lib/auth";
import type { Deck } from "../types";

interface Props {
  user: AuthUser;
  decks: Deck[];
  onUserUpdated: (u: AuthUser) => void;
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card-surface text-center">
      <p className="text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

export default function ProfilePage({ user, decks, onUserUpdated }: Props) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; msg: string } | null>(null);

  const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);
  const knownCards = decks.reduce((n, d) => n + d.cards.filter((c) => c.known).length, 0);
  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    if (nameErr || emailErr) {
      setStatus({ kind: "error", msg: nameErr ?? emailErr! });
      return;
    }
    const result = updateProfile(user.id, name.trim(), email.trim());
    if (result.error) {
      setStatus({ kind: "error", msg: result.error });
      return;
    }
    onUserUpdated(result.user!);
    setStatus({ kind: "ok", msg: "Profile updated successfully." });
  };

  return (
    <section aria-label="Profile" className="animate-fade-up">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">Account</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">Your profile</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your personal information.</p>
      </div>

      {/* Identity hero */}
      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-accent-600 to-accent-400 p-6 text-white shadow-lg shadow-accent-600/20">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold ring-2 ring-white/40">
          {initial}
        </span>
        <div>
          <p className="text-lg font-bold">{user.name}</p>
          <p className="text-sm text-white/80">{user.email}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <StatCard label="Decks" value={decks.length} />
        <StatCard label="Cards" value={totalCards} />
        <StatCard label="Known" value={totalCards === 0 ? "0%" : `${Math.round((knownCards / totalCards) * 100)}%`} />
      </div>

      {/* Edit form */}
      <form onSubmit={saveProfile} className="card-surface">
        <p className="mb-4 text-sm font-semibold text-slate-900">Edit information</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">Name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Your name" />
          </label>
          <label className="block">
            <span className="field-label">Email</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Your email" />
          </label>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button type="submit" className="btn-primary">Save changes</button>
          {status && (
            <p role={status.kind === "error" ? "alert" : "status"} className={`text-sm ${status.kind === "ok" ? "text-emerald-600" : "text-red-600"}`}>
              {status.msg}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

export function PasswordCard({ user }: { user: AuthUser }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "error"; msg: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = updatePassword(user.id, current, next);
    if (result.error) {
      setStatus({ kind: "error", msg: result.error });
      return;
    }
    setCurrent("");
    setNext("");
    setStatus({ kind: "ok", msg: "Password changed successfully." });
    void user;
  };

  return (
    <form onSubmit={submit} className="card-surface mt-6">
      <p className="mb-4 text-sm font-semibold text-slate-900">Change password</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">Current password</span>
          <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} aria-label="Current password" />
        </label>
        <label className="block">
          <span className="field-label">New password</span>
          <input className="input" type="password" value={next} onChange={(e) => setNext(e.target.value)} aria-label="New password" />
        </label>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="submit" className="btn-primary">Update password</button>
        {status && (
          <p role={status.kind === "error" ? "alert" : "status"} className={`text-sm ${status.kind === "ok" ? "text-emerald-600" : "text-red-600"}`}>
            {status.msg}
          </p>
        )}
      </div>
    </form>
  );
}
