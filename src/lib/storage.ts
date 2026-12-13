// Browser storage can be missing or blocked (private mode, sandboxed previews), so every call is guarded.
const KEY = 'acg:v1'

export function load<T>(fallback: T): T {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

export function save(value: unknown) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    /* storage unavailable: state stays in memory for this visit */
  }
}

export function clear() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
