import { useState } from "react";
import type { Deck } from "../types";
import { useT } from "../lib/i18n";

interface Props {
  decks: Deck[];
  onAdd: (name: string) => boolean;
  onOpen: (deckId: string) => void;
}

export default function DeckList({ decks, onAdd, onOpen }: Props) {
  const t = useT();
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAdd(name)) setName("");
  };

  const filtered = decks.filter((d) =>
    d.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);

  return (
    <section aria-label={t("decks.myDecks")} className="animate-fade-up">
      {/* Hero header — matches the auth brand panel */}
      <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-accent-600 via-accent-500 to-accent-700 p-8 text-white shadow-lg shadow-accent-600/20 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-200">
          {t("decks.library")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("decks.myDecks")}
        </h1>
        <p className="mt-2 max-w-md text-sm text-accent-100">
          {decks.length === 0
            ? t("decks.heroEmpty")
            : `${decks.length} ${decks.length === 1 ? t("decks.deck") : t("decks.decks")} · ${totalCards} ${totalCards === 1 ? t("decks.card") : t("decks.cards")} · ${t("decks.heroSummarySuffix")}`}
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <form onSubmit={submit} className="flex flex-1 gap-2">
          <label htmlFor="new-deck" className="sr-only">
            {t("decks.newDeckPlaceholder")}
          </label>
          <input
            id="new-deck"
            className="input py-3"
            placeholder={t("decks.newDeckPlaceholder")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
          />
          <button type="submit" className="btn-primary whitespace-nowrap py-3">
            {t("decks.create")}
          </button>
        </form>
        {decks.length > 0 && (
          <label className="sm:w-64">
            <span className="sr-only">{t("decks.searchPlaceholder")}</span>
            <input
              className="input py-3"
              placeholder={t("decks.searchPlaceholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="animate-pop flex flex-col items-center rounded-3xl border border-dashed border-accent-200 bg-white py-16 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-accent-700 text-2xl text-white shadow-md shadow-accent-600/30">
            🗂
          </span>
          <p className="mt-5 text-base font-semibold text-slate-900 dark:text-white">
            {decks.length === 0 ? t("decks.noDecks") : t("decks.noMatch")}
          </p>
          <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
            {decks.length === 0 ? t("decks.noDecksHint") : t("decks.noMatchHint")}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((deck) => {
            const known = deck.cards.filter((c) => c.known).length;
            const total = deck.cards.length;
            const pct = total === 0 ? 0 : Math.round((known / total) * 100);
            return (
              <li key={deck.id}>
                <button
                  className="group w-full rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-accent-200 hover:shadow-lg hover:shadow-accent-600/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-accent-800 dark:hover:shadow-accent-400/10"
                  onClick={() => onOpen(deck.id)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-slate-900 transition-colors group-hover:text-accent-700 dark:text-white dark:group-hover:text-accent-300">
                      {deck.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent-700 ring-1 ring-accent-100 dark:bg-accent-900/40 dark:text-accent-200 dark:ring-accent-800">
                      {total} {total === 1 ? t("decks.card") : t("decks.cards")}
                    </span>
                  </div>
                  {total > 0 ? (
                    <div className="mt-4">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-600 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        {known}/{total} {t("decks.known")} ·{" "}
                        <span className="font-semibold text-accent-600 dark:text-accent-400">
                          {pct}%
                        </span>
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-slate-400">
                      {t("decks.emptyDeck")}
                    </p>
                  )}
                  <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-accent-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-accent-400">
                    {t("decks.openDeck")}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
