import { useEffect, useMemo, useState } from "react";
import type { Deck } from "../types";
import type { DecksApi } from "../hooks/useDecks";
import { useT } from "../lib/i18n";

interface Props {
  deck: Deck;
  api: DecksApi;
  onExit: () => void;
}

export default function StudySession({ deck, api, onExit }: Props) {
  const t = useT();
  const queue = useMemo(() => deck.cards.filter((c) => !c.known), [deck.cards]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (index >= queue.length && queue.length > 0) setDone(true);
  }, [index, queue.length]);

  const card = queue[index];

  const mark = (known: boolean) => {
    if (!card) return;
    api.markCard(deck.id, card.id, known);
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && e.key === "ArrowRight") mark(true);
      else if (flipped && e.key === "ArrowLeft") mark(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (deck.cards.length === 0) {
    return (
      <div className="animate-fade-up flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-accent-50 text-3xl dark:bg-accent-900/40">
          🃏
        </span>
        <p className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
          {t("study.noCards")}
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t("study.noCardsHint")}
        </p>
        <button className="btn-primary mt-5" onClick={onExit}>
          {t("study.backToDeck")}
        </button>
      </div>
    );
  }

  if (done || !card) {
    const masteryPct = Math.round(
      (deck.cards.filter((c) => c.known).length / deck.cards.length) * 100
    );
    return (
      <div className="animate-fade-up mx-auto mt-8 max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5 text-center dark:border-slate-700 dark:bg-slate-900">
        <div className="relative bg-gradient-to-br from-accent-600 via-accent-500 to-accent-700 py-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/15 text-3xl backdrop-blur">
            🎉
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-white">
            {t("study.complete")}
          </p>
          <p className="mt-1 text-sm text-accent-100">{t("study.completeHint")}</p>
        </div>
        <div className="px-8 py-8">
          <div className="mx-auto max-w-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>{t("study.deckMastery")}</span>
              <span className="font-bold text-accent-600">{masteryPct}%</span>
            </div>
            <div className="progress-track mt-2">
              <div className="progress-fill" style={{ width: `${masteryPct}%` }} />
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {deck.cards.filter((c) => c.known).length}/{deck.cards.length}{" "}
              {t("study.markedKnown")}
            </p>
          </div>
          <div className="mt-7 flex justify-center gap-3">
            <button
              className="btn-secondary"
              onClick={() => {
                api.resetDeckProgress(deck.id);
                setIndex(0);
                setFlipped(false);
                setDone(false);
              }}
            >
              ↻ {t("study.restudy")}
            </button>
            <button className="btn-primary" onClick={onExit}>
              {t("study.backToDeck")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section aria-label={t("study.ariaLabel")} className="animate-fade-up mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          {t("study.card")}{" "}
          <span className="font-bold text-slate-900 dark:text-white">{index + 1}</span> /{" "}
          {queue.length}
        </span>
        <div className="flex items-center gap-2">
          <span className="badge bg-accent-50 text-accent-700 dark:bg-accent-900/40 dark:text-accent-200">
            {deck.cards.filter((c) => c.known).length} {t("study.knownInDeck")}
          </span>
          <button
            className="btn-secondary px-3 py-1.5 text-xs"
            onClick={onExit}
            title={t("study.exitHint")}
          >
            ✕ {t("study.exit")}
          </button>
        </div>
      </div>
      <div
        className="progress-track mb-6"
        role="progressbar"
        aria-valuenow={Math.round((index / queue.length) * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-fill" style={{ width: `${(index / queue.length) * 100}%` }} />
      </div>

      <div className="flip-scene">
        <button
          className="group relative flex min-h-[22rem] w-full flex-col items-center justify-center gap-5 overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg shadow-slate-900/5 transition-all hover:border-accent-300 hover:shadow-xl hover:shadow-accent-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-slate-700 dark:bg-slate-900"
          onClick={() => setFlipped((f) => !f)}
          aria-live="polite"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent-50 blur-2xl dark:bg-accent-900/30" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-accent-100/60 blur-2xl dark:bg-accent-900/20" />
          <span className="relative z-10 rounded-full bg-gradient-to-r from-accent-600 to-accent-500 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white shadow-sm">
            {flipped ? t("study.answer") : t("study.question")}
          </span>
          <p
            key={flipped ? "back" : "front"}
            className="rise-in relative z-10 max-w-lg text-2xl font-semibold leading-snug text-slate-900 dark:text-white"
          >
            {flipped ? card.back : card.front}
          </p>
          <p className="relative z-10 text-xs text-slate-400 dark:text-slate-500">
            {flipped ? t("study.judgeHint") : t("study.flipHint")}
          </p>
        </button>
      </div>

      {flipped && (
        <div className="rise-in mt-6 flex justify-center gap-3">
          <button className="btn-danger-solid px-6" onClick={() => mark(false)}>
            ✗ {t("study.didntKnow")}
          </button>
          <button className="btn-primary px-6" onClick={() => mark(true)}>
            ✓ {t("study.knewIt")}
          </button>
        </div>
      )}
    </section>
  );
}
