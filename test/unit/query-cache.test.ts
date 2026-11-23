import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { QueryCache as Cache } from '../../client/src/lib/queryCache.js' with { 'resolution-mode': 'import' }

let QueryCache: typeof Cache
beforeAll(async () => { ({ QueryCache } = await import('../../client/src/lib/queryCache.js')) })
const deferred = <T>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}

describe('Query cache', () => {
  it('shares concurrent requests for the same query', async () => {
    const cache = new QueryCache<number>(2)
    const loader = vi.fn(async () => 1)
    await expect(Promise.all([cache.load('a', loader), cache.load('a', loader)])).resolves.toEqual([1, 1])
    expect(loader).toHaveBeenCalledTimes(1)
  })

  it('evicts the least recently used result', async () => {
    const cache = new QueryCache<number>(2)
    await cache.load('a', async () => 1)
    await cache.load('b', async () => 2)
    expect(cache.get('a')).toBe(1)
    await cache.load('c', async () => 3)
    expect(cache.get('b')).toBeUndefined()
    expect(cache.get('a')).toBe(1)
    expect(cache.get('c')).toBe(3)
  })

  it.each(['delete', 'clear'] as const)('does not repopulate invalidated results after %s', async action => {
    const cache = new QueryCache<number>(2)
    const old = deferred<number>()
    const request = cache.load('a', () => old.promise)
    if (action === 'delete') cache.delete('a')
    else cache.clear()
    await cache.load('a', async () => 2)
    old.resolve(1)
    expect(await request).toBe(1)
    expect(cache.get('a')).toBe(2)
  })

  it('keeps the newest forced response when requests finish out of order', async () => {
    const cache = new QueryCache<number>(2)
    const old = deferred<number>()
    const request = cache.load('a', () => old.promise)
    await cache.load('a', async () => 2, true)
    old.resolve(1)
    await request
    expect(cache.get('a')).toBe(2)
  })

  it('releases a rejected request so the next attempt can succeed', async () => {
    const cache = new QueryCache<number>(2)
    await expect(cache.load('a', async () => { throw new Error('offline') })).rejects.toThrow('offline')
    expect(await cache.load('a', async () => 2)).toBe(2)
  })
})
