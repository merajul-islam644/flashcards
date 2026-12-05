import { useMemo, useState } from "react";
import type { View } from "./types";
import type { AuthUser } from "./lib/auth";
import { getSession, signOut } from "./lib/auth";
import { useDecks } from "./hooks/useDecks";
import TopBar from "./components/TopBar";
import Sidebar from "./components/Sidebar";
import DeckList from "./components/DeckList";
import DeckEditor from "./components/DeckEditor";
import StudySession from "./components/StudySession";
import ProfilePage from "./components/ProfilePage";
import SettingsPage from "./components/SettingsPage";
import AuthPage from "./components/AuthPage";
import StatsPage from "./components/StatsPage";

export default function App() {
  const decksApi = useDecks();
  const [user, setUser] = useState<AuthUser | null>(() => getSession());
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [view, setView] = useState<View>({ screen: "stats" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const activeDeck = useMemo(() => {
    if (view.screen !== "deck" && view.screen !== "study") return undefined;
    return decksApi.decks.find((d) => d.id === view.deckId);
  }, [view, decksApi.decks]);

  const openDeck = (deckId: string) => {
    setView({ screen: "deck", deckId });
    setSidebarOpen(false);
  };

  const navigate = (screen: View["screen"]) => {
    if (screen === "deck" || screen === "study") return;
    setView({ screen });
  };

  const handleSignOut = () => {
    signOut();
    setUser(null);
    setView({ screen: "decks" });
  };

  if (!user) {
    return (
      <AuthPage
        initialMode={authMode}
        onSuccess={(u) => {
          setUser(u);
          setView({ screen: "decks" });
        }}
        onSwitch={setAuthMode}
      />
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950">
      <TopBar
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        user={user}
        onSignOut={handleSignOut}
        onNavigate={navigate}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        sidebarCollapsed={sidebarCollapsed}
      />

      <Sidebar
        onHome={() => setView({ screen: "decks" })}
        decks={decksApi.decks}
        view={view}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onNavigate={navigate}
        onOpen={openDeck}
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <div
        className={`w-full flex-1 pb-16 pt-8 transition-[padding] duration-300 ${
          sidebarCollapsed ? "lg:pl-16" : "lg:pl-60"
        }`}
      >
        <div className="mx-auto w-full max-w-3xl px-4 lg:max-w-5xl lg:px-8">
          {decksApi.error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {decksApi.error}
              <button
                className="ml-3 font-semibold underline"
                onClick={decksApi.clearError}
              >
                dismiss
              </button>
            </div>
          )}

          <main className="flex-1">
            {view.screen === "decks" && (
              <DeckList
                decks={decksApi.decks}
                onAdd={decksApi.addDeck}
                onOpen={openDeck}
              />
            )}
            {view.screen === "deck" &&
              (activeDeck ? (
                <DeckEditor
                  deck={activeDeck}
                  api={decksApi}
                  onStudy={() => setView({ screen: "study", deckId: activeDeck.id })}
                />
              ) : (
                <p className="text-slate-400">Deck not found.</p>
              ))}
            {view.screen === "study" &&
              (activeDeck ? (
                <StudySession deck={activeDeck} api={decksApi} onExit={() => setView({ screen: "deck", deckId: activeDeck.id })} />
              ) : (
                <p className="text-slate-400">Deck not found.</p>
              ))}
            {view.screen === "stats" && (
              <StatsPage
                decks={decksApi.decks}
                userName={user.name}
                onStudyDeck={(deckId) => setView({ screen: "study", deckId })}
                onOpenDeck={openDeck}
                onBrowseDecks={() => setView({ screen: "decks" })}
              />
            )}
            {view.screen === "profile" && (
              <ProfilePage
                user={user}
                decks={decksApi.decks}
                onUserUpdated={setUser}
              />
            )}
            {view.screen === "settings" && (
              <SettingsPage user={user} api={decksApi} onSignOut={handleSignOut} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
