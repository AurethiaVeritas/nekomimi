/// <reference lib="dom" />
import type { subscribeServerLogs as Subscribe } from '../../client/src/lib/serverLogs.js' with { 'resolution-mode': 'import' }
let subscribeServerLogs: typeof Subscribe
beforeAll(async () => { ({ subscribeServerLogs } = await import('../../client/src/lib/serverLogs.js')) })
const valid = { level: 'info', message: 'QA fixture', timestamp: '2026-01-01T00:00:00Z' }
const deferred = <T>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}
const flush = () => new Promise<void>(resolve => queueMicrotask(resolve))
const options = () => ({
  loadHistory: vi.fn(async (_signal: AbortSignal): Promise<{ logs: unknown[] }> => ({ logs: [valid] })),
  openStream: vi.fn(() => ({ onmessage: null as EventSource['onmessage'], close: vi.fn() })),
  onHistory: vi.fn(), onEntry: vi.fn(), onError: vi.fn(),
})

describe('Server log subscription', () => {
  it('never opens a stream when unmounted before history resolves', async () => {
    const history = deferred<{ logs: unknown[] }>()
    const opts = options()
    opts.loadHistory.mockReturnValue(history.promise)
    const close = subscribeServerLogs(opts)
    close()
    history.resolve({ logs: [valid] })
    await flush()
    expect(opts.loadHistory.mock.calls[0][0].aborted).toBe(true)
    expect(opts.openStream).not.toHaveBeenCalled()
    expect(opts.onHistory).not.toHaveBeenCalled()
    expect(opts.onError).not.toHaveBeenCalled()
  })

  it('bounds history and filters entries that would break timestamp rendering', async () => {
    const opts = options()
    opts.loadHistory.mockResolvedValue({ logs: [null, { ...valid, timestamp: 'invalid' }, ...Array(600).fill(valid)] })
    const close = subscribeServerLogs(opts)
    await flush()
    expect(opts.onHistory.mock.calls[0][0]).toHaveLength(500)
    close()
    expect(opts.openStream.mock.results[0].value.close).toHaveBeenCalledTimes(1)
  })

  it('ignores malformed messages and callbacks after cleanup', async () => {
    const opts = options()
    const close = subscribeServerLogs(opts)
    await flush()
    const stream = opts.openStream.mock.results[0].value
    const emit = (data: string) => stream.onmessage?.call(stream as EventSource, new MessageEvent('message', { data }))
    emit('null')
    emit('broken')
    emit(JSON.stringify({ ...valid, timestamp: 'invalid' }))
    emit(JSON.stringify(valid))
    expect(opts.onEntry).toHaveBeenCalledTimes(1)
    close()
    emit(JSON.stringify(valid))
    expect(opts.onEntry).toHaveBeenCalledTimes(1)
  })

  it('still subscribes when the history request fails', async () => {
    const opts = options()
    opts.loadHistory.mockRejectedValue(new Error('history unavailable'))
    const close = subscribeServerLogs(opts)
    await flush()
    expect(opts.onError).toHaveBeenCalledTimes(1)
    expect(opts.openStream).toHaveBeenCalledTimes(1)
    close()
  })
})
