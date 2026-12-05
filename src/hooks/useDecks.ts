import { useCallback, useEffect, useState } from "react";
import type { Card, Deck } from "../types";
import { loadDecks, saveDecks, uid } from "../lib/storage";

export function useDecks() {
  const [decks, setDecks] = useState<Deck[]>(() => loadDecks());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveDecks(decks);
  }, [decks]);

  const addDeck = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Deck name cannot be empty.");
      return false;
    }
    setDecks((prev) => [
      { id: uid(), name: trimmed, createdAt: Date.now(), cards: [] },
      ...prev,
    ]);
    setError(null);
    return true;
  }, []);

  const renameDeck = useCallback((deckId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Deck name cannot be empty.");
      return;
    }
    setDecks((prev) =>
      prev.map((d) => (d.id === deckId ? { ...d, name: trimmed } : d))
    );
    setError(null);
  }, []);

  const deleteDeck = useCallback((deckId: string) => {
    setDecks((prev) => prev.filter((d) => d.id !== deckId));
  }, []);

  const addCard = useCallback((deckId: string, front: string, back: string) => {
    const f = front.trim();
    const b = back.trim();
    if (!f || !b) {
      setError("Both sides of a card are required.");
      return false;
    }
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? {
              ...d,
              cards: [
                ...d.cards,
                { id: uid(), front: f, back: b, known: false } as Card,
              ],
            }
          : d
      )
    );
    setError(null);
    return true;
  }, []);

  const editCard = useCallback(
    (deckId: string, cardId: string, front: string, back: string) => {
      const f = front.trim();
      const b = back.trim();
      if (!f || !b) {
        setError("Both sides of a card are required.");
        return;
      }
      setDecks((prev) =>
        prev.map((d) =>
          d.id === deckId
            ? {
                ...d,
                cards: d.cards.map((c) =>
                  c.id === cardId ? { ...c, front: f, back: b } : c
                ),
              }
            : d
        )
      );
      setError(null);
    },
    []
  );

  const deleteCard = useCallback((deckId: string, cardId: string) => {
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) }
          : d
      )
    );
  }, []);

  const markCard = useCallback(
    (deckId: string, cardId: string, known: boolean) => {
      setDecks((prev) =>
        prev.map((d) =>
          d.id === deckId
            ? {
                ...d,
                cards: d.cards.map((c) =>
                  c.id === cardId ? { ...c, known } : c
                ),
              }
            : d
        )
      );
    },
    []
  );

  const resetDeckProgress = useCallback((deckId: string) => {
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? { ...d, cards: d.cards.map((c) => ({ ...c, known: false })) }
          : d
      )
    );
  }, []);

  return {
    decks,
    error,
    clearError: () => setError(null),
    addDeck,
    renameDeck,
    deleteDeck,
    addCard,
    editCard,
    deleteCard,
    markCard,
    resetDeckProgress,
  };
}

export type DecksApi = ReturnType<typeof useDecks>;
