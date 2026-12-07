/**
 * Tiny in-memory TTL cache with request coalescing.
 * TheSportsDB's free tier allows 30 requests/minute, so every upstream call
 * goes through here. Cache entries survive across page loads on a warm
 * server instance; serverless cold starts simply refetch.
 */
const store = new Map()
const inflight = new Map()

export async function cached(key, ttlMs, loader) {
  const now = Date.now()
  const hit = store.get(key)
  if (hit && hit.expires > now) return hit.value

  if (inflight.has(key)) return inflight.get(key)

  const promise = (async () => {
    try {
      const value = await loader()
      store.set(key, { value, expires: Date.now() + ttlMs })
      return value
    } finally {
      inflight.delete(key)
    }
  })()

  inflight.set(key, promise)
  return promise
}

export function invalidate(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key)
  }
}

/** Cap concurrent upstream calls so a page render stays inside the rate limit. */
let active = 0
const queue = []
const MAX_CONCURRENT = 4

export function limit(fn) {
  return new Promise((resolve, reject) => {
    const run = () => {
      active += 1
      Promise.resolve()
        .then(fn)
        .then(resolve, reject)
        .finally(() => {
          active -= 1
          const next = queue.shift()
          if (next) next()
        })
    }
    if (active < MAX_CONCURRENT) run()
    else queue.push(run)
  })
}
