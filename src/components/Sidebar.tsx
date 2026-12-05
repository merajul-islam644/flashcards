import { useEffect } from "react";
import type { Deck, View } from "../types";
import { useT } from "../lib/i18n";
import {
  LayoutDashboard,
  FolderClosed,
  User,
  Settings,
  PanelLeftClose,
  type LucideIcon,
} from "lucide-react";

type PageKey = "decks" | "profile" | "settings" | "stats";

interface Props {
  decks: Deck[];
  view: View;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onHome: () => void;
  onNavigate: (screen: PageKey) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const PAGES: { key: PageKey; labelKey: string; icon: LucideIcon }[] = [
  { key: "stats", labelKey: "sidebar.dashboard", icon: LayoutDashboard },
  { key: "decks", labelKey: "sidebar.decks", icon: FolderClosed },
  { key: "profile", labelKey: "sidebar.profile", icon: User },
  { key: "settings", labelKey: "sidebar.settings", icon: Settings },
];

export default function Sidebar({
  decks,
  view,
  collapsed,
  onToggleCollapse,
  onHome,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: Props) {
  const t = useT();
  const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);
  const totalKnown = decks.reduce(
    (n, d) => n + d.cards.filter((c) => c.known).length,
    0
  );

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const go = (screen: PageKey) => {
    onNavigate(screen);
    onCloseMobile();
  };

  const compact = collapsed;

  const rowClasses = (isActive: boolean) =>
    `group relative flex w-full items-center overflow-hidden rounded-xl text-left transition-all duration-150 ${
      compact ? "justify-center px-0 py-2.5" : "gap-3 px-3 py-2.5"
    } ${
      isActive
        ? "bg-gradient-to-r from-accent-50 to-white ring-1 ring-accent-200 dark:from-accent-500/15 dark:to-accent-500/5 dark:ring-accent-500/30"
        : "hover:bg-slate-50 dark:hover:bg-slate-800"
    }`;

  const collapseToggle = (
    <button
      className="btn-ghost flex h-8 w-8 shrink-0 items-center justify-center !p-0 text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
      onClick={onToggleCollapse}
      aria-label="Collapse sidebar"
      title="Collapse sidebar"
    >
      <PanelLeftClose aria-hidden size={16} />
    </button>
  );

  const logo = (inDrawer: boolean) => (
    <div
      className={`-mx-4 flex h-16 shrink-0 items-center border-b border-slate-200 px-4 dark:border-slate-800 ${
        compact && !inDrawer ? "-mx-2 justify-center px-2" : "justify-between"
      }`}
    >
      <button
        className="group flex items-center gap-3 rounded-xl text-left"
        onClick={() => {
          onHome();
          onCloseMobile();
        }}
        aria-label="Flashcards home"
      >
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center transition-transform group-hover:scale-105">
          <svg aria-hidden width="36" height="36" viewBox="0 0 36 36" fill="none">
            <defs>
              <linearGradient id="logoGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#818cf8" />
                <stop offset="1" stopColor="#4f46e5" />
              </linearGradient>
            </defs>
            <rect x="4" y="9" width="22" height="16" rx="4" fill="url(#logoGrad)" opacity="0.45" />
            <rect x="10" y="5" width="22" height="16" rx="4" fill="url(#logoGrad)" />
            <path d="M15 13h8M15 17h5" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        {(!compact || inDrawer) && (
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            Flashcards
          </span>
        )}
      </button>
      {/* Collapse toggle INSIDE the sidebar while expanded (desktop only) */}
      {!compact && !inDrawer && collapseToggle}
    </div>
  );

  const content = (inDrawer: boolean) => (
    <div className={`flex h-full flex-col gap-6 overflow-y-auto pb-6 ${compact && !inDrawer ? "px-2" : "px-4"}`}>
      {/* App identity + collapse toggle at the very top */}
      {logo(inDrawer)}

      <div>
        {(!compact || inDrawer) && (
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {t("sidebar.menu")}
          </p>
        )}
        <nav aria-label="Main navigation">
          <ul className="flex flex-col gap-1">
            {PAGES.map((page) => {
              const Icon = page.icon;
              const label = t(page.labelKey);
              const isActive =
                view.screen === page.key ||
                (page.key === "decks" &&
                  (view.screen === "deck" || view.screen === "study"));
              return (
                <li key={page.key}>
                  <button
                    className={rowClasses(isActive)}
                    onClick={() => go(page.key)}
                    aria-current={isActive && (!compact || inDrawer) ? "page" : undefined}
                    aria-label={compact && !inDrawer ? label : undefined}
                    title={compact && !inDrawer ? label : undefined}
                  >
                    {isActive && (!compact || inDrawer) && (
                      <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-gradient-to-b from-accent-500 to-accent-700" />
                    )}
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        isActive && (!compact || inDrawer)
                          ? "text-accent-600 dark:text-accent-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    {(!compact || inDrawer) && (
                      <span
                        className={`text-sm font-medium ${
                          isActive ? "text-accent-700 dark:text-accent-300" : "text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {label}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {(!compact || inDrawer) && (
        <div className="relative mt-auto overflow-hidden rounded-2xl bg-gradient-to-br from-accent-600 via-accent-500 to-accent-700 p-4 text-white shadow-md shadow-accent-600/20">
          <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10 blur-xl" />
          <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-100">
            {t("sidebar.overallProgress")}
          </p>
          <p className="mt-1.5 text-xl font-bold tracking-tight">
            {totalKnown}
            <span className="text-sm font-medium text-accent-100">
              {" "}
              / {totalCards} {t("sidebar.known")}
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{
                width: `${totalCards === 0 ? 0 : Math.round((totalKnown / totalCards) * 100)}%`,
              }}
            />
          </div>
          <p className="mt-2 text-[11px] text-accent-100">
            {totalCards === 0
              ? t("sidebar.addCards")
              : `${totalCards - totalKnown} ${t("sidebar.leftToMaster")}`}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar — full height from the very top, border runs all the way up */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200 bg-white/95 backdrop-blur-xl transition-[width] duration-200 dark:border-slate-800 dark:bg-slate-900/95 lg:block ${
          compact ? "w-16" : "w-60"
        }`}
        aria-label="Sidebar"
      >
        {content(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="animate-slide-in absolute inset-y-0 left-0 w-72 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            aria-label="Sidebar"
          >
            {content(true)}
          </aside>
        </div>
      )}
    </>
  );
}
