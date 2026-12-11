export const VALID_EMAIL = 'student@example.com';
export const VALID_PASSWORD = 'Student123!';
const SESSION_KEY = 'auth_session';
export type Credentials = { email: string; password: string };
export type Session = { email: string; remember: boolean };
export type Errors = { email: string; password: string };
export type Message = { text: string; type: '' | 'success' | 'failure' };
export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isValidPassword = (value: string): boolean =>
  value.length >= 8 && /[A-Z]/.test(value) && /[0-9]/.test(value);
export function validate(credentials: Credentials): Errors {
  return {
    email: isValidEmail(credentials.email.trim()) ? '' : 'Enter a valid email address.',
    password: isValidPassword(credentials.password)
      ? ''
      : 'Use at least 8 characters, one uppercase letter and one number.',
  };
}
export function checkCredentials(credentials: Credentials): boolean {
  return credentials.email.trim() === VALID_EMAIL && credentials.password === VALID_PASSWORD;
}
export async function mockLogin(credentials: Credentials): Promise<boolean> {
  await new Promise<void>((resolve) => setTimeout(resolve, 700));
  return checkCredentials(credentials);
}
export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
export function saveSession(email: string, remember: boolean): void {
  clearSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(SESSION_KEY, JSON.stringify({ email }));
}
export function restoreSession(): Session | null {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    const raw = saved ?? sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (
      typeof value !== 'object' ||
      value === null ||
      !('email' in value) ||
      typeof value.email !== 'string' ||
      value.email !== VALID_EMAIL
    )
      return null;
    return { email: value.email, remember: saved !== null };
  } catch {
    return null;
  }
}
export function launchConfetti(): void {
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  const colors = ['#7c3aed', '#2563eb', '#22c55e', '#f59e0b', '#ec4899'];
  for (let i = 0; i < 50; i++) {
    const particle = document.createElement('div');
    particle.className = 'confetti';
    particle.setAttribute('aria-hidden', 'true');
    particle.style.left = `${Math.random() * 100}vw`;
    particle.style.backgroundColor = colors[i % colors.length] ?? '#7c3aed';
    particle.style.animationDelay = `${Math.random() * 0.5}s`;
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 3000);
  }
}
