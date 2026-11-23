/// <reference lib="dom" />
type ActiveScan = { jobId: string | null; status: string }
type ScanRecovery = { state: 'running'; jobId: string } | { state: 'idle' | 'unknown' }

// A disconnected SSE stream does not prove that a scan is still running.
// Keep controls blocked only for a confirmed job or an unknown server state.
export async function recoverScanConnection(
  getActiveScan: () => Promise<ActiveScan>,
  signal: AbortSignal,
): Promise<ScanRecovery | null> {
  try {
    const active = await getActiveScan()
    if (signal.aborted) return null
    return active.jobId && active.status === 'running'
      ? { state: 'running', jobId: active.jobId }
      : { state: 'idle' }
  } catch {
    return signal.aborted ? null : { state: 'unknown' }
  }
}
