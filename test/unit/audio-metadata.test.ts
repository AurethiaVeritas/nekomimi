/// <reference lib="dom" />
import type { loadAudioMetadata as LoadMetadata } from '../../client/src/lib/audioMetadata.js' with { 'resolution-mode': 'import' }
let loadAudioMetadata: typeof LoadMetadata
beforeAll(async () => { ({ loadAudioMetadata } = await import('../../client/src/lib/audioMetadata.js')) })

class FakeAudio extends EventTarget {
  duration = 12
  preload = ''
  crossOrigin = ''
  src = ''
  load = vi.fn()
  removeAttribute = vi.fn()
}

describe('Audio metadata loading', () => {
  afterEach(() => vi.useRealTimers())

  it('limits large-folder requests, advances when metadata arrives, and cancels remaining work', async () => {
    const audios: FakeAudio[] = []
    const createAudio = () => {
      const audio = new FakeAudio()
      audios.push(audio)
      return audio as unknown as HTMLAudioElement
    }
    const onResult = vi.fn()
    const stop = loadAudioMetadata(Array.from({ length: 100 }, (_, key) => ({ key: String(key), url: `/${key}.wav` })), onResult, createAudio)
    expect(audios).toHaveLength(4)
    audios[0].dispatchEvent(new Event('loadedmetadata'))
    await Promise.resolve()
    expect(audios).toHaveLength(5)
    expect(onResult).toHaveBeenCalledWith('0', 12)
    stop()
    audios[1].dispatchEvent(new Event('loadedmetadata'))
    await Promise.resolve()
    expect(onResult).toHaveBeenCalledTimes(1)
    expect(audios).toHaveLength(5)
    for (const audio of audios) expect(audio.removeAttribute).toHaveBeenCalledWith('src')
  })

  it('releases stalled requests and reports errors without blocking the queue', async () => {
    vi.useFakeTimers()
    const onResult = vi.fn()
    const stop = loadAudioMetadata([{ key: 'stalled', url: '/stalled.wav' }], onResult, () => new FakeAudio() as unknown as HTMLAudioElement)
    await vi.advanceTimersByTimeAsync(10_000)
    expect(onResult).toHaveBeenCalledWith('stalled', null)
    expect(vi.getTimerCount()).toBe(0)
    stop()
  })
})
