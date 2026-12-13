import { describe, expect, it } from 'vitest';
import { memberAuth } from '@/test/fixtures';
import { AUTH_STORAGE_KEY, clearAuth, getStoredToken, loadAuth, saveAuth } from './auth-storage';

describe('auth storage', () => {
  it('persists and loads a valid session', () => {
    saveAuth(memberAuth);

    expect(loadAuth()).toEqual(memberAuth);
    expect(getStoredToken()).toBe(memberAuth.token);
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe(JSON.stringify(memberAuth));
  });

  it('returns null when no session exists', () => {
    expect(loadAuth()).toBeNull();
    expect(getStoredToken()).toBeNull();
  });

  it('rejects malformed or incomplete sessions', () => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, '{not json');
    expect(loadAuth()).toBeNull();

    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token: 'token' }));
    expect(loadAuth()).toBeNull();

    window.localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ ...memberAuth, user: { ...memberAuth.user, role: 'owner' } }),
    );
    expect(loadAuth()).toBeNull();
  });

  it('clears the stored session and token', () => {
    saveAuth(memberAuth);
    clearAuth();

    expect(loadAuth()).toBeNull();
    expect(getStoredToken()).toBeNull();
  });
});
