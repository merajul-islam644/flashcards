import { useEffect, useRef, useState } from "react";
import type { AuthUser } from "../lib/auth";
import { useTheme } from "../hooks/useTheme";

interface TopBarProps {
  onToggleSidebar: () => void;
  user: AuthUser;
  onSignOut: () => void;
  onNavigate: (screen: "profile" | "settings") => void;
  onToggleCollapse: () => void;
  sidebarCollapsed: boolean;
}

export default function TopBar({
  onToggleSidebar,
  user,
  onSignOut,
  onNavigate,
  onToggleCollapse,
  sidebarCollapsed,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  return (
    <header
      className={`sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur-xl transition-[padding] duration-200 dark:border-slate-800 dark:bg-slate-900/85 ${
        sidebarCollapsed ? "lg:pl-16" : "lg:pl-60"
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            className="btn-ghost h-9 w-9 !p-0 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation sidebar"
          >
            <span aria-hidden className="text-lg leading-none">☰</span>
          </button>
          {/* Desktop collapse toggle — only visible while the sidebar is collapsed,
              since the expanded sidebar carries its own collapse button inside */}
          {sidebarCollapsed && (
            <button
              className="btn-ghost hidden h-9 w-9 !p-0 text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white lg:flex"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <svg
                aria-hidden
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="rotate-180"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="9" y1="4" x2="9" y2="20" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Theme toggler */}
          <button
            className="btn-ghost h-9 w-9 !p-0 dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <div className="relative" ref={menuRef}>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-600 text-sm font-semibold text-white ring-2 ring-white transition hover:ring-accent-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:ring-slate-800"
              aria-label="User profile menu"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {initial}
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="animate-pop absolute right-0 top-12 z-30 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-lg shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-700">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                </div>
                <div className="p-1.5">
                  <button
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate("profile");
                    }}
                  >
                    Profile
                  </button>
                  <button
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate("settings");
                    }}
                  >
                    Settings
                  </button>
                  <button
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 dark:hover:bg-red-900/30"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
