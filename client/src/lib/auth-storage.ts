import type { AuthResult } from './types';

export const AUTH_STORAGE_KEY = 'stagepass.auth';

const isAuthResult = (value: unknown): value is AuthResult => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<AuthResult>;

  return (
    typeof candidate.token === 'string' &&
    candidate.token.length > 0 &&
    Boolean(candidate.user) &&
    typeof candidate.user?.id === 'string' &&
    typeof candidate.user?.name === 'string' &&
    typeof candidate.user?.email === 'string' &&
    (candidate.user?.role === 'user' || candidate.user?.role === 'admin')
  );
};

export const loadAuth = (): AuthResult | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    return isAuthResult(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const saveAuth = (auth: AuthResult): void => {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
};

export const clearAuth = (): void => {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getStoredToken = (): string | null => loadAuth()?.token ?? null;
