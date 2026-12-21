'use client';

/**
 * Token handling for the browser.
 *
 * The access token lives in memory for the tab and is mirrored to
 * sessionStorage so a reload does not sign the traveller out. The refresh
 * token is kept in sessionStorage too, which is a deliberate trade for a
 * development setup: in production, move refresh tokens to an httpOnly,
 * SameSite=Lax cookie set by the API and delete this file's refresh handling.
 */
const ACCESS_KEY = 'selam.access';
const REFRESH_KEY = 'selam.refresh';

let inMemoryAccessToken: string | null = null;

export function setTokens(accessToken: string, refreshToken?: string): void {
  inMemoryAccessToken = accessToken;
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) window.sessionStorage.setItem(REFRESH_KEY, refreshToken);
}

export function getAccessToken(): string | null {
  if (inMemoryAccessToken) return inMemoryAccessToken;
  if (typeof window === 'undefined') return null;
  inMemoryAccessToken = window.sessionStorage.getItem(ACCESS_KEY);
  return inMemoryAccessToken;
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(REFRESH_KEY);
}

export function clearTokens(): void {
  inMemoryAccessToken = null;
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(ACCESS_KEY);
  window.sessionStorage.removeItem(REFRESH_KEY);
}
