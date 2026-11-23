/// <reference lib="dom" />
// Aborting saves work; the identity check also rejects late responses from
// loaders that cannot cancel an already completed network operation.
export class LatestRequest {
  private controller: AbortController | undefined

  start(): AbortSignal {
    this.cancel()
    this.controller = new AbortController()
    return this.controller.signal
  }

  isCurrent(signal: AbortSignal): boolean {
    return this.controller?.signal === signal && !signal.aborted
  }

  cancel(): void {
    this.controller?.abort()
    this.controller = undefined
  }
}
