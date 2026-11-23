// A small LRU cache keeps query history bounded. Pending requests are shared,
// and only the latest request for a key may populate the cache.
export class QueryCache<T> {
  private readonly values = new Map<string, T>()
  private readonly pending = new Map<string, Promise<T>>()

  constructor(private readonly maxEntries: number) {
    if (!Number.isInteger(maxEntries) || maxEntries < 1) throw new Error('Cache capacity must be a positive integer')
  }

  get(key: string): T | undefined {
    if (!this.values.has(key)) return undefined
    const value = this.values.get(key)!
    this.values.delete(key)
    this.values.set(key, value)
    return value
  }

  load(key: string, loader: () => Promise<T>, force = false): Promise<T> {
    if (!force) {
      if (this.values.has(key)) return Promise.resolve(this.get(key)!)
      const pending = this.pending.get(key)
      if (pending) return pending
    }
    const request = Promise.resolve().then(loader).then(value => {
      if (this.pending.get(key) === request) {
        this.values.delete(key)
        this.values.set(key, value)
        if (this.values.size > this.maxEntries) this.values.delete(this.values.keys().next().value!)
      }
      return value
    }).finally(() => {
      if (this.pending.get(key) === request) this.pending.delete(key)
    })
    this.pending.set(key, request)
    return request
  }

  delete(key: string): void {
    this.values.delete(key)
    this.pending.delete(key)
  }

  clear(): void {
    this.values.clear()
    this.pending.clear()
  }
}
