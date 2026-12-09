function attempt<T>(action: () => T, fallback: T): T {
  try {
    return action()
  } catch {
    return fallback
  }
}

export const safeLocalStorage: Storage = {
  get length() {
    return attempt(() => window.localStorage.length, 0)
  },
  clear: () => attempt(() => window.localStorage.clear(), undefined),
  key: (index) => attempt(() => window.localStorage.key(index), null),
  getItem: (key) => attempt(() => window.localStorage.getItem(key), null),
  setItem: (key, value) => attempt(() => window.localStorage.setItem(key, value), undefined),
  removeItem: (key) => attempt(() => window.localStorage.removeItem(key), undefined),
}
