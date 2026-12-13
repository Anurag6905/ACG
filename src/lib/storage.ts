// Browser storage can be missing or blocked (private mode, sandboxed previews), so every call is guarded.
const KEY = 'acg:v2'

export function load<T extends object>(fallback: T, key = KEY, store: 'local' | 'session' = 'local'): T {
  try {
    const raw = (store === 'local' ? window.localStorage : window.sessionStorage).getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

export function save(value: unknown, key = KEY, store: 'local' | 'session' = 'local') {
  try {
    ;(store === 'local' ? window.localStorage : window.sessionStorage).setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable: state stays in memory for this visit */
  }
}

export function clear(key = KEY, store: 'local' | 'session' = 'local') {
  try {
    ;(store === 'local' ? window.localStorage : window.sessionStorage).removeItem(key)
  } catch {
    /* ignore */
  }
}
