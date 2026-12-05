/**
 * App preferences — localStorage persistence behind a small API.
 */

export interface AppSettings {
  flipAnimation: boolean;
  confirmBeforeDelete: boolean;
  keyboardHints: boolean;
  showAnswerFirst: boolean;
  soundEnabled: boolean;
  compactList: boolean;
}

const KEY = "flashcards.settings.v1";

export const DEFAULT_SETTINGS: AppSettings = {
  flipAnimation: true,
  confirmBeforeDelete: true,
  keyboardHints: true,
  showAnswerFirst: false,
  soundEnabled: false,
  compactList: false,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: AppSettings): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}
