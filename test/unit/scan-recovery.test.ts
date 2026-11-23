/// <reference lib="dom" />
import type { recoverScanConnection as Recover } from '../../client/src/lib/scanRecovery.js' with { 'resolution-mode': 'import' }
let recoverScanConnection: typeof Recover
beforeAll(async () => { ({ recoverScanConnection } = await import('../../client/src/lib/scanRecovery.js')) })

describe('Scan connection recovery', () => {
  it('releases controls when a rejected scan has left the server idle', async () => {
    expect(await recoverScanConnection(async () => ({ jobId: null, status: 'idle' }), new AbortController().signal))
      .toEqual({ state: 'idle' })
  })
  it('reconnects only to a confirmed running job', async () => {
    expect(await recoverScanConnection(async () => ({ jobId: 'job-1', status: 'running' }), new AbortController().signal))
      .toEqual({ state: 'running', jobId: 'job-1' })
    expect(await recoverScanConnection(async () => ({ jobId: 'job-1', status: 'done' }), new AbortController().signal))
      .toEqual({ state: 'idle' })
  })
  it('does not assume the server is idle when the status request fails', async () => {
    expect(await recoverScanConnection(async () => { throw new Error('offline') }, new AbortController().signal))
      .toEqual({ state: 'unknown' })
  })
  it('does not reconnect after navigation during the status request', async () => {
    const controller = new AbortController()
    const pending = recoverScanConnection(async () => {
      controller.abort()
      return { jobId: 'job-1', status: 'running' }
    }, controller.signal)
    expect(await pending).toBeNull()
  })
})
