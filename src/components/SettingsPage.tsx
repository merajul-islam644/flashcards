import { useEffect, useState } from "react";
import type { AuthUser } from "../lib/auth";
import type { DecksApi } from "../hooks/useDecks";
import { loadSettings, saveSettings, type AppSettings } from "../lib/settings";

interface Props {
  user: AuthUser;
  api: DecksApi;
  onSignOut: () => void;
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl px-1 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <span>
        <span className="block text-sm font-medium text-slate-900">{label}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>
      </span>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-[1.375rem]" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export default function SettingsPage({ user, api, onSignOut }: Props) {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const totalDecks = api.decks.length;
  const totalCards = api.decks.reduce((n, d) => n + d.cards.length, 0);

  const update = (patch: Partial<AppSettings>) =>
    setSettings((s) => ({ ...s, ...patch }));

  const wipeEverything = () => {
    api.decks.forEach((d) => api.deleteDeck(d.id));
    localStorage.removeItem("flashcards.users");
    localStorage.removeItem("flashcards.session");
    onSignOut();
  };

  return (
    <section aria-label="Settings" className="animate-fade-up">
      <div className="mb-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Preferences and account controls.
        </p>
      </div>

      {/* Study preferences */}
      <div className="card-surface mb-6">
        <h2 className="text-sm font-semibold text-slate-900">Study preferences</h2>
        <div className="mt-2 divide-y divide-slate-100">
          <Toggle
            label="Card flip animation"
            hint="Play the smooth 3D flip when revealing an answer."
            checked={settings.flipAnimation}
            onChange={(v) => update({ flipAnimation: v })}
          />
          <Toggle
            label="Confirm before delete"
            hint="Ask for confirmation before deleting decks and cards."
            checked={settings.confirmBeforeDelete}
            onChange={(v) => update({ confirmBeforeDelete: v })}
          />
          <Toggle
            label="Keyboard hints"
            hint="Show Space / ← → shortcut hints during study sessions."
            checked={settings.keyboardHints}
            onChange={(v) => update({ keyboardHints: v })}
          />
        </div>
      </div>

      {/* Account stats */}
      <div className="card-surface mb-6">
        <h2 className="text-sm font-semibold text-slate-900">Account</h2>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-slate-50 px-3 py-4 dark:bg-slate-800">
            <p className="text-2xl font-bold text-slate-900">{totalDecks}</p>
            <p className="text-xs text-slate-500">decks</p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-4 dark:bg-slate-800">
            <p className="text-2xl font-bold text-slate-900">{totalCards}</p>
            <p className="text-xs text-slate-500">cards</p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-4 dark:bg-slate-800">
            <p className="text-2xl font-bold text-slate-900">{user.name.charAt(0).toUpperCase()}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-red-200 bg-red-50/50 p-5">
        <h2 className="text-sm font-semibold text-red-700">Danger zone</h2>
        <p className="mt-1 text-xs text-red-600/80">
          Permanently remove your account and all local data.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            className="btn-secondary"
            onClick={() => {
              api.decks.forEach((d) => api.resetDeckProgress(d.id));
            }}
          >
            Reset all progress
          </button>
          {confirmDelete ? (
            <>
              <button className="btn-danger-solid" onClick={wipeEverything}>
                Yes, delete everything
              </button>
              <button className="btn-ghost" onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button className="btn-danger" onClick={() => setConfirmDelete(true)}>
              Delete account & data
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
