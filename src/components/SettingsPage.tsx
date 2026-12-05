import { useEffect, useState } from "react";
import type { AuthUser } from "../lib/auth";
import type { DecksApi } from "../hooks/useDecks";
import { loadSettings, saveSettings, type AppSettings } from "../lib/settings";
import { useT } from "../lib/i18n";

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
        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">{label}</span>
        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{hint}</span>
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

export default function SettingsPage({ user, api }: Props) {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const t = useT();

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const totalDecks = api.decks.length;
  const totalCards = api.decks.reduce((n, d) => n + d.cards.length, 0);

  const update = (patch: Partial<AppSettings>) =>
    setSettings((s) => ({ ...s, ...patch }));

  return (
    <section aria-label={t("settings.title")} className="animate-fade-up">
      <div className="mb-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">{t("settings.title")}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </div>

      {/* Study preferences */}
      <div className="card-surface mb-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("settings.studyPrefs")}</h2>
        <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-700">
          <Toggle
            label={t("settings.flipAnimation")}
            hint={t("settings.flipAnimationHint")}
            checked={settings.flipAnimation}
            onChange={(v) => update({ flipAnimation: v })}
          />
          <Toggle
            label={t("settings.confirmDelete")}
            hint={t("settings.confirmDeleteHint")}
            checked={settings.confirmBeforeDelete}
            onChange={(v) => update({ confirmBeforeDelete: v })}
          />
          <Toggle
            label={t("settings.keyboardHints")}
            hint={t("settings.keyboardHintsHint")}
            checked={settings.keyboardHints}
            onChange={(v) => update({ keyboardHints: v })}
          />
        </div>
      </div>

      {/* Account stats */}
      <div className="card-surface mb-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("settings.account")}</h2>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-slate-50 px-3 py-4 dark:bg-slate-800">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalDecks}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("settings.decks")}</p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-4 dark:bg-slate-800">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalCards}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("settings.cards")}</p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-4 dark:bg-slate-800">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{user.name.charAt(0).toUpperCase()}</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
