import { useState } from "react";
import type { AuthUser } from "../lib/auth";
import { updateProfile, validateName, validateEmail, updatePassword } from "../lib/auth";
import type { Deck } from "../types";
import { useT } from "../lib/i18n";

interface Props {
  user: AuthUser;
  decks: Deck[];
  onUserUpdated: (u: AuthUser) => void;
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card-surface text-center">
      <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export default function ProfilePage({ user, decks, onUserUpdated }: Props) {
  const t = useT();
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
      setStatus({ kind: "error", msg: t("profile.invalidNameEmail") });
      return;
    }
    const result = updateProfile(user.id, name.trim(), email.trim());
    if (result.error) {
      setStatus({ kind: "error", msg: t("profile.updateFailed") });
      return;
    }
    onUserUpdated(result.user!);
    setStatus({ kind: "ok", msg: t("profile.updated") });
  };

  return (
    <section aria-label={t("profile.ariaLabel")} className="animate-fade-up">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">{t("settings.account")}</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white">{t("profile.title")}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("profile.subtitle")}</p>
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
        <StatCard label={t("profile.decks")} value={decks.length} />
        <StatCard label={t("profile.cards")} value={totalCards} />
        <StatCard
          label={t("sidebar.known")}
          value={totalCards === 0 ? "0%" : `${Math.round((knownCards / totalCards) * 100)}%`}
        />
      </div>

      {/* Edit form */}
      <form onSubmit={saveProfile} className="card-surface">
        <p className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">{t("profile.editInfo")}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">{t("auth.name")}</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label={t("auth.namePlaceholder")} />
          </label>
          <label className="block">
            <span className="field-label">{t("auth.email")}</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label={t("auth.email")} />
          </label>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button type="submit" className="btn-primary">{t("profile.save")}</button>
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
  const t = useT();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "error"; msg: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = updatePassword(user.id, current, next);
    if (result.error) {
      setStatus({ kind: "error", msg: t("profile.pwChangeFailed") });
      return;
    }
    setCurrent("");
    setNext("");
    setStatus({ kind: "ok", msg: t("profile.pwChanged") });
    void user;
  };

  return (
    <form onSubmit={submit} className="card-surface mt-6">
      <p className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">{t("profile.changePw")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">{t("profile.currentPw")}</span>
          <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} aria-label={t("profile.currentPw")} />
        </label>
        <label className="block">
          <span className="field-label">{t("profile.newPw")}</span>
          <input className="input" type="password" value={next} onChange={(e) => setNext(e.target.value)} aria-label={t("profile.newPw")} />
        </label>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="submit" className="btn-primary">{t("profile.updatePw")}</button>
        {status && (
          <p role={status.kind === "error" ? "alert" : "status"} className={`text-sm ${status.kind === "ok" ? "text-emerald-600" : "text-red-600"}`}>
            {status.msg}
          </p>
        )}
      </div>
    </form>
  );
}
