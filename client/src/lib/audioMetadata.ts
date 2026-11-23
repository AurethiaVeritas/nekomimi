/// <reference lib="dom" />
// Large folders must not start one media request per file at once.
const MAX_CONCURRENT_METADATA_REQUESTS = 4
const METADATA_TIMEOUT_MS = 10_000

type MetadataFile = { key: string; url: string }

export function loadAudioMetadata(
  files: MetadataFile[],
  onResult: (key: string, duration: number | null) => void,
  createAudio: () => HTMLAudioElement = () => document.createElement('audio'),
): () => void {
  const pending = new Set<() => void>()
  let disposed = false
  let index = 0

  const pump = () => {
    while (!disposed && pending.size < MAX_CONCURRENT_METADATA_REQUESTS && index < files.length) {
      const file = files[index++]
      const audio = createAudio()
      const cleanup = () => {
        clearTimeout(timer)
        audio.removeEventListener('loadedmetadata', onLoaded)
        audio.removeEventListener('error', onError)
        audio.removeAttribute('src')
        // Explicitly release the resource even if metadata never arrived.
        try { audio.load() } catch { }
        pending.delete(cleanup)
      }
      const finish = (duration: number | null) => {
        if (disposed || !pending.has(cleanup)) return
        cleanup()
        onResult(file.key, duration)
        queueMicrotask(pump)
      }
      const onLoaded = () => finish(Number.isFinite(audio.duration) ? audio.duration : null)
      const onError = () => finish(null)
      const timer = setTimeout(onError, METADATA_TIMEOUT_MS)
      pending.add(cleanup)
      audio.addEventListener('loadedmetadata', onLoaded)
      audio.addEventListener('error', onError)
      audio.preload = 'metadata'
      audio.crossOrigin = 'use-credentials'
      audio.src = file.url
      try { audio.load() } catch { onError() }
    }
  }
  pump()
  return () => {
    disposed = true
    for (const cleanup of pending) cleanup()
  }
}
