/**
 * Safe storage utilities for browser localStorage and sessionStorage.
 * Node.js 22+ has an experimental localStorage global that is incompatible
 * with browser localStorage, so we need to check for window.localStorage explicitly.
 */

// Check if we're in a browser environment with working localStorage
export const isBrowser = (): boolean => {
  try {
    if (typeof window === "undefined") return false;
    if (window.localStorage == null) return false;

    // Test if localStorage actually works by trying to call getItem
    const testKey = "__storage_test__";
    try {
      window.localStorage.setItem(testKey, "test");
      window.localStorage.removeItem(testKey);
      return (
        typeof window.localStorage.getItem === "function" &&
        typeof window.localStorage.setItem === "function"
      );
    } catch {
      return false;
    }
  } catch {
    return false;
  }
};

// Safe localStorage wrapper
export const safeLocalStorage = {
  getItem: (key: string): string | null => {
    if (!isBrowser()) return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    if (!isBrowser()) return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Silently fail if localStorage is not available
    }
  },
  removeItem: (key: string): void => {
    if (!isBrowser()) return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Silently fail if localStorage is not available
    }
  },
};

// Safe sessionStorage wrapper
export const safeSessionStorage = {
  getItem: (key: string): string | null => {
    if (!isBrowser()) return null;
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    if (!isBrowser()) return;
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // Silently fail if sessionStorage is not available
    }
  },
  removeItem: (key: string): void => {
    if (!isBrowser()) return;
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Silently fail if sessionStorage is not available
    }
  },
};
