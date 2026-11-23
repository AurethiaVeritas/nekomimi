import type { LatestRequest as Request } from '../../client/src/lib/latestRequest.js' with { 'resolution-mode': 'import' }
let LatestRequest: typeof Request
beforeAll(async () => { ({ LatestRequest } = await import('../../client/src/lib/latestRequest.js')) })

describe('Latest request ownership', () => {
  it('aborts the previous request and ignores its late response', () => {
    const requests = new LatestRequest()
    const first = requests.start()
    const second = requests.start()
    expect(first.aborted).toBe(true)
    expect(requests.isCurrent(first)).toBe(false)
    expect(requests.isCurrent(second)).toBe(true)
  })

  it('rejects responses after cleanup and allows a fresh request', () => {
    const requests = new LatestRequest()
    const signal = requests.start()
    requests.cancel()
    requests.cancel()
    expect(signal.aborted).toBe(true)
    expect(requests.isCurrent(signal)).toBe(false)
    expect(requests.isCurrent(requests.start())).toBe(true)
  })
})
