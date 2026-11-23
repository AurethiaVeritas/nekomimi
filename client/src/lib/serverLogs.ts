/// <reference lib="dom" />
import type { LogEntry } from '../../../types/shared.js'

export const INITIAL_LOG_LIMIT = 200
export const MAX_VISIBLE_LOG_ENTRIES = 500

type LogStream = Pick<EventSource, 'onmessage' | 'close'>
type LogSubscription = {
  loadHistory: (signal: AbortSignal) => Promise<{ logs: unknown[] }>
  openStream: () => LogStream
  onHistory: (logs: LogEntry[]) => void
  onEntry: (entry: LogEntry) => void
  onError: (error: unknown) => void
}

export function isLogEntry(value: unknown): value is LogEntry {
  if (!value || typeof value !== 'object') return false
  const log = value as Record<string, unknown>
  return (log.level === 'info' || log.level === 'warn' || log.level === 'error')
    && typeof log.message === 'string'
    && typeof log.timestamp === 'string'
    && Number.isFinite(Date.parse(log.timestamp))
}

// Cleanup owns both phases: leaving while history is loading must never open
// a stream afterward. EventSource handles transient reconnects itself.
export function subscribeServerLogs(options: LogSubscription): () => void {
  const controller = new AbortController()
  let stream: LogStream | undefined
  void (async () => {
    try {
      const history = await options.loadHistory(controller.signal)
      if (controller.signal.aborted) return
      options.onHistory(Array.isArray(history.logs)
        ? history.logs.filter(isLogEntry).slice(-MAX_VISIBLE_LOG_ENTRIES) : [])
    } catch (error) {
      if (!controller.signal.aborted) options.onError(error)
    }
    if (controller.signal.aborted) return
    try {
      stream = options.openStream()
      stream.onmessage = event => {
        if (controller.signal.aborted) return
        try {
          const entry: unknown = JSON.parse(event.data)
          if (isLogEntry(entry)) options.onEntry(entry)
        } catch { /* Ignore malformed SSE messages. */ }
      }
    } catch (error) {
      if (!controller.signal.aborted) options.onError(error)
    }
  })()
  return () => {
    controller.abort()
    stream?.close()
  }
}
