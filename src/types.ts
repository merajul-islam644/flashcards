export interface Card {
  id: string;
  front: string;
  back: string;
  known: boolean;
}

export interface Deck {
  id: string;
  name: string;
  createdAt: number;
  cards: Card[];
}

export type View =
  | { screen: "auth" }
  | { screen: "decks" }
  | { screen: "deck"; deckId: string }
  | { screen: "study"; deckId: string }
  | { screen: "profile" }
  | { screen: "settings" }
  | { screen: "stats" };
