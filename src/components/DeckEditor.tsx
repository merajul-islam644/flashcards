import { useState } from "react";
import type { Deck } from "../types";
import type { DecksApi } from "../hooks/useDecks";
import { useT } from "../lib/i18n";

interface Props {
  deck: Deck;
  api: DecksApi;
  onStudy: () => void;
}

export default function DeckEditor({ deck, api, onStudy }: Props) {
  const t = useT();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFront, setEditFront] = useState("");
  const [editBack, setEditBack] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const addCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (api.addCard(deck.id, front, back)) {
      setFront("");
      setBack("");
    }
  };

  const startEdit = (id: string, f: string, b: string) => {
    setEditingId(id);
    setEditFront(f);
    setEditBack(b);
  };

  const saveEdit = () => {
    if (editingId) api.editCard(deck.id, editingId, editFront, editBack);
    setEditingId(null);
  };

  const known = deck.cards.filter((c) => c.known).length;
  const total = deck.cards.length;
  const pct = total === 0 ? 0 : Math.round((known / total) * 100);

  return (
    <section aria-label={`Deck: ${deck.name}`} className="animate-fade-up">
      {/* Branded header band */}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-accent-600 via-accent-500 to-accent-700 p-6 text-white shadow-md shadow-accent-600/20">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-200">
              {t("editor.deckLabel")}
            </p>
            <input
              className="mt-1 max-w-xs w-full rounded-xl border border-transparent bg-transparent px-2 py-1.5 text-2xl font-bold tracking-tight text-white placeholder-accent-200 transition-colors hover:border-white/30 hover:bg-white/10 focus:border-white/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/30"
              value={deck.name}
              onChange={(e) => api.renameDeck(deck.id, e.target.value)}
              aria-label={t("editor.deckName")}
              maxLength={60}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="btn bg-white text-accent-700 shadow-sm hover:bg-accent-50 active:scale-[0.98]"
              onClick={onStudy}
              disabled={total === 0}
            >
              ▶ {t("stats.studyDeck")}
            </button>
            {confirmDelete ? (
              <>
                <button className="btn-danger-solid" onClick={() => api.deleteDeck(deck.id)}>
                  {t("editor.confirmDelete")}
                </button>
                <button
                  className="btn text-white ring-1 ring-white/40 hover:bg-white/10"
                  onClick={() => setConfirmDelete(false)}
                >
                  {t("common.cancel")}
                </button>
              </>
            ) : (
              <button
                className="btn text-red-100 ring-1 ring-white/30 hover:bg-red-600/20 hover:text-white"
                onClick={() => setConfirmDelete(true)}
              >
                {t("editor.deleteDeck")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Progress */}
      {total > 0 && (
        <div className="card-surface mb-6 !p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">
              <span className="font-semibold text-slate-900">{known}</span>/{total} {t("decks.known")}
            </span>
            <span className="font-semibold text-accent-600">{pct}%</span>
          </div>
          <div className="progress-track mt-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-600 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <button
            className="mt-2 text-xs text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
            onClick={() => {
              if (!window.confirm(t("editor.resetConfirm"))) return;
              api.resetDeckProgress(deck.id);
            }}
          >
            {t("editor.resetProgress")}
          </button>
        </div>
      )}

      {/* Add card form */}
      <form onSubmit={addCard} className="card-surface mb-6">
        <p className="mb-4 text-sm font-semibold text-slate-900">{t("editor.addNewCard")}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">{t("editor.front")}</span>
            <textarea
              className="input min-h-[4rem] resize-y"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              maxLength={300}
              placeholder={t("editor.frontPlaceholder")}
            />
          </label>
          <label className="block">
            <span className="field-label">{t("editor.back")}</span>
            <textarea
              className="input min-h-[4rem] resize-y"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              maxLength={300}
              placeholder={t("editor.backPlaceholder")}
            />
          </label>
        </div>
        <button type="submit" className="btn-primary mt-4">
          {t("editor.addCard")}
        </button>
      </form>

      {/* Card list */}
      {total === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-accent-200 bg-white py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-50 text-2xl text-accent-600">
            🃏
          </span>
          <p className="mt-4 text-sm font-semibold text-slate-900">{t("editor.emptyDeck")}</p>
          <p className="mt-1 text-sm text-slate-500">
            {t("editor.emptyDeckHint")}
          </p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {deck.cards.map((card, i) => (
            <li
              key={card.id}
              className="card-surface !p-4 transition-all hover:-translate-y-0.5 hover:border-accent-200 hover:shadow-md"
            >
              {editingId === card.id ? (
                <div className="animate-pop">
                  <input
                    className="input mb-2"
                    value={editFront}
                    onChange={(e) => setEditFront(e.target.value)}
                    maxLength={300}
                    aria-label={t("editor.editFront")}
                  />
                  <input
                    className="input"
                    value={editBack}
                    onChange={(e) => setEditBack(e.target.value)}
                    maxLength={300}
                    aria-label={t("editor.editBack")}
                  />
                  <div className="mt-3 flex gap-2">
                    <button className="btn-primary" onClick={saveEdit}>
                      {t("common.save")}
                    </button>
                    <button className="btn-ghost" onClick={() => setEditingId(null)}>
                      {t("common.cancel")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="mr-1.5 font-mono text-xs font-semibold text-accent-500">
                        #{i + 1}
                      </span>
                      <span className="font-medium text-slate-900">{card.front}</span>
                    </p>
                    <p className="mt-1 truncate text-sm text-slate-500">{card.back}</p>
                    {card.known && (
                      <span className="badge mt-2 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                        ✓ {t("decks.known")}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      className="btn-ghost px-2 py-1"
                      onClick={() => startEdit(card.id, card.front, card.back)}
                      aria-label={`${t("editor.editCard")} ${i + 1}`}
                    >
                      ✎
                    </button>
                    <button
                      className="btn-ghost px-2 py-1 text-red-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() => api.deleteCard(deck.id, card.id)}
                      aria-label={`${t("editor.deleteCard")} ${i + 1}`}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
