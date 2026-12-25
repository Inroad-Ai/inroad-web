// localStorage throws in private windows and when site data is blocked, and
// a lost preference is never worth a crashed page.
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Same reasoning as readStorage: the preference just won't persist.
  }
}

/** Removes every saved value whose key starts with this prefix. */
export function clearStorage(prefix: string): void {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Same reasoning as readStorage: there is nothing saved to clear.
  }
}
