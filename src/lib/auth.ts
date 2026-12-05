/**
 * Local authentication layer — no backend, localStorage persistence.
 * Stored behind a small API so it can be swapped for a real server later.
 */

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface StoredUser extends AuthUser {
  /** Obfuscated (NOT securely hashed — local demo only) password marker. */
  pw: string;
}

const USERS_KEY = "flashcards.users";
const SESSION_KEY = "flashcards.session";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function obfuscate(pw: string): string {
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = (Math.imul(31, h) + pw.charCodeAt(i)) | 0;
  }
  return `v1:${h.toString(36)}`;
}

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) return "Email is required.";
  if (!EMAIL_RE.test(email.trim())) return "Enter a valid email address.";
  return null;
}

export function validatePassword(pw: string): string | null {
  if (!pw) return "Password is required.";
  if (pw.length < 6) return "Password must be at least 6 characters.";
  return null;
}

export function validateName(name: string): string | null {
  if (!name.trim()) return "Name is required.";
  if (name.trim().length < 2) return "Name must be at least 2 characters.";
  return null;
}

export function signUp(
  name: string,
  email: string,
  password: string
): { user?: AuthUser; error?: string } {
  const normalized = normalizeEmail(email);
  const users = readUsers();
  if (users.some((u) => u.email === normalized)) {
    return { error: "An account with this email already exists." };
  }
  const user: StoredUser = {
    id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim(),
    email: normalized,
    pw: obfuscate(password),
  };
  writeUsers([...users, user]);
  setSession({ id: user.id, name: user.name, email: user.email });
  return { user: { id: user.id, name: user.name, email: user.email } };
}

export function signIn(
  email: string,
  password: string
): { user?: AuthUser; error?: string } {
  const normalized = normalizeEmail(email);
  const user = readUsers().find((u) => u.email === normalized);
  if (!user || user.pw !== obfuscate(password)) {
    return { error: "Incorrect email or password." };
  }
  setSession({ id: user.id, name: user.name, email: user.email });
  return { user: { id: user.id, name: user.name, email: user.email } };
}

export function getSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as AuthUser).id === "string" &&
      typeof (parsed as AuthUser).email === "string"
    ) {
      return parsed as AuthUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function setSession(user: AuthUser): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function signOut(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function updateProfile(
  userId: string,
  name: string,
  email: string
): { user?: AuthUser; error?: string } {
  const normalized = normalizeEmail(email);
  if (!validateName(name)) return { error: validateName(name) || undefined };
  const nameError = validateName(name);
  if (nameError) return { error: nameError };
  const emailError = validateEmail(email);
  if (emailError) return { error: emailError };
  const users = readUsers();
  const me = users.find((u) => u.id === userId);
  if (!me) return { error: "Account not found." };
  if (users.some((u) => u.id !== userId && u.email === normalized)) {
    return { error: "An account with this email already exists." };
  }
  me.name = name.trim();
  me.email = normalized;
  writeUsers(users);
  const updated: AuthUser = { id: me.id, name: me.name, email: me.email };
  setSession(updated);
  return { user: updated };
}

export function updatePassword(
  userId: string,
  currentPw: string,
  newPw: string
): { error?: string } {
  const users = readUsers();
  const me = users.find((u) => u.id === userId);
  if (!me) return { error: "Account not found." };
  if (me.pw !== obfuscate(currentPw)) {
    return { error: "Current password is incorrect." };
  }
  if (newPw.length < 6) {
    return { error: "New password must be at least 6 characters." };
  }
  me.pw = obfuscate(newPw);
  writeUsers(users);
  return {};
}
