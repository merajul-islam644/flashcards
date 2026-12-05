import type { Deck } from "../types";

const KEY = "flashcards.v1";

export function loadDecks(): Deck[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (d): d is Deck =>
        typeof d === "object" &&
        d !== null &&
        typeof (d as Deck).id === "string" &&
        typeof (d as Deck).name === "string" &&
        Array.isArray((d as Deck).cards)
    );
  } catch {
    return [];
  }
}

export function saveDecks(decks: Deck[]): void {
  localStorage.setItem(KEY, JSON.stringify(decks));
}

export function uid(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}
