/**
 * Polyfill to prevent Node.js 22+ broken localStorage from interfering
 * This file should be imported at the very top of the app to ensure
 * Node.js's broken localStorage global doesn't cause issues
 */

// Create a safe no-op localStorage for server-side
const createSafeLocalStorage = () => ({
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
  key: () => null,
  get length() { return 0; },
});

// Run in both server and client to ensure broken localStorage is handled
(function() {
  try {
    // Check if we're in Node.js (server-side)
    if (typeof window === "undefined") {
      const safeStorage = createSafeLocalStorage();
      
      // Override the broken localStorage global if it exists
      // @ts-ignore - We're intentionally overriding global localStorage
      if (typeof global !== "undefined") {
        try {
          // Test if it's broken
          if (global.localStorage && typeof global.localStorage.getItem !== "function") {
            // It's broken - replace it with safe version
            // @ts-ignore
            global.localStorage = safeStorage;
          } else if (!global.localStorage) {
            // It doesn't exist - create safe version to prevent errors
            // @ts-ignore
            global.localStorage = safeStorage;
          }
        } catch {
          // If we can't test it, replace it anyway
          // @ts-ignore
          global.localStorage = safeStorage;
        }
      }
      
      // Also override globalThis
      // @ts-ignore
      if (typeof globalThis !== "undefined") {
        try {
          // Test if it's broken
          if (globalThis.localStorage && typeof globalThis.localStorage.getItem !== "function") {
            // It's broken - replace it with safe version
            // @ts-ignore
            globalThis.localStorage = safeStorage;
          } else if (!globalThis.localStorage) {
            // It doesn't exist - create safe version
            // @ts-ignore
            globalThis.localStorage = safeStorage;
          }
        } catch {
          // If we can't test it, replace it anyway
          // @ts-ignore
          globalThis.localStorage = safeStorage;
        }
      }
    }
  } catch {
    // Silently fail if we can't fix it
  }
})();

