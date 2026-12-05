import type { Deck } from "../types";

interface Props {
  decks: Deck[];
  userName: string;
  onStudyDeck: (deckId: string) => void;
  onOpenDeck: (deckId: string) => void;
  onBrowseDecks: () => void;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function StatsPage({
  decks,
  userName,
  onStudyDeck,
  onOpenDeck,
  onBrowseDecks,
}: Props) {
  const allCards = decks.flatMap((d) => d.cards);
  const totalCards = allCards.length;
  const totalKnown = allCards.filter((c) => c.known).length;
  const totalLearning = totalCards - totalKnown;
  const pct = totalCards === 0 ? 0 : Math.round((totalKnown / totalCards) * 100);

  const ranked = [...decks]
    .map((d) => {
      const total = d.cards.length;
      const known = d.cards.filter((c) => c.known).length;
      return {
        id: d.id,
        name: d.name,
        total,
        known,
        pct: total === 0 ? 0 : Math.round((known / total) * 100),
      };
    })
    .sort((a, b) => b.pct - a.pct || b.total - a.total);

  const best = ranked[0];
  const weakest =
    [...ranked].reverse().find((d) => d.total > 0 && d.pct < 100) ??
    ranked[ranked.length - 1];

  const firstName = userName.split("@")[0].split(/[.\s_]/)[0];

  return (
    <section aria-label="Stats" className="flex flex-col gap-6">
      {/* Hero greeting */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-accent-600 via-accent-500 to-accent-700 p-6 text-white shadow-md shadow-accent-600/20 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-white/10 blur-xl" />
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-100">
          {greeting()}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Hey {firstName} 👋
        </h1>
        <p className="mt-1 max-w-md text-sm text-accent-100">
          {totalCards === 0
            ? "Let's get started — create your first deck and begin mastering cards."
            : totalLearning === 0
              ? "Incredible! Every card across all your decks is mastered. 🎉"
              : `You have ${totalLearning} card${totalLearning === 1 ? "" : "s"} left to master. Keep going!`}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {weakest && weakest.total > 0 && weakest.pct < 100 && (
            <button
              onClick={() => onStudyDeck(weakest.id)}
              className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-accent-700 shadow-sm transition hover:bg-accent-50 active:scale-[0.98]"
            >
              ▶ Study “{weakest.name}”
            </button>
          )}
          <button
            onClick={onBrowseDecks}
            className="rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 active:scale-[0.98]"
          >
            🗂️ Browse decks
          </button>
        </div>
      </div>

      {decks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-3xl" aria-hidden="true">📊</p>
          <p className="mt-2 font-semibold text-slate-700 dark:text-slate-200">
            No data yet
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Create a deck and study some cards to see statistics here.
          </p>
          <button
            onClick={onBrowseDecks}
            className="mt-4 rounded-xl bg-accent-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-700"
          >
            Create your first deck
          </button>
        </div>
      ) : (
        <>
          {/* Key metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Cards mastered
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {totalKnown}
                <span className="text-sm font-medium text-slate-400">
                  {" "}
                  / {totalCards}
                </span>
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-600 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-400">{pct}% overall</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total decks
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {decks.length}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {totalCards} card{totalCards === 1 ? "" : "s"} in total
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Still learning
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {totalLearning}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {totalLearning === 0
                  ? "All caught up 🎉"
                  : `card${totalLearning === 1 ? "" : "s"} left to master`}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Best deck
              </p>
              <p className="mt-1.5 truncate text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {best?.name ?? "—"}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {best ? `${best.known}/${best.total} known · ${best.pct}%` : "—"}
              </p>
            </div>
          </div>

          {/* Progress by deck */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Progress by deck
              </h2>
              <button
                onClick={onBrowseDecks}
                className="text-xs font-semibold text-accent-600 hover:underline"
              >
                View all →
              </button>
            </div>
            <ul className="mt-4 flex flex-col gap-4">
              {ranked.map((d) => (
                <li key={d.id}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <button
                      onClick={() => onOpenDeck(d.id)}
                      className="truncate font-medium text-slate-700 hover:text-accent-600 hover:underline dark:text-slate-200"
                    >
                      {d.name}
                    </button>
                    <span className="shrink-0 text-xs text-slate-400">
                      {d.known}/{d.total} · {d.pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        d.pct >= 70
                          ? "bg-emerald-500"
                          : d.pct >= 30
                            ? "bg-amber-500"
                            : "bg-rose-400"
                      }`}
                      style={{ width: `${d.pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            {weakest && weakest.total > 0 && weakest.pct < 100 && (
              <p className="mt-4 text-xs text-slate-400">
                Tip: “{weakest.name}” needs the most work —{" "}
                <button
                  onClick={() => onStudyDeck(weakest.id)}
                  className="font-semibold text-accent-600 hover:underline"
                >
                  start a study session
                </button>
                .
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
