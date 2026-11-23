// Retry safe reads on transient failures. Writes require explicit opt-in because
// a failed response can arrive after the server has already committed a change.

const DEFAULT_READ_RETRIES = 2;
const DEFAULT_RETRY_BASE_DELAY_MS = 300;
const DEFAULT_RETRY_JITTER_MS = 200;
// Bound both server hints and exponential backoff so a tab remains responsive.
const MAX_RETRY_DELAY_MS = 30_000;
const MILLISECONDS_PER_SECOND = 1000;
const SAFE_RETRY_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

function retryDelay(attempt: number, baseDelay: number, jitter: number, response?: Response): number {
  const retryAfter = response?.headers.get('Retry-After');
  if (retryAfter) {
    const seconds = Number(retryAfter);
    const delay = Number.isFinite(seconds)
      ? seconds * MILLISECONDS_PER_SECOND
      : Date.parse(retryAfter) - Date.now();
    if (Number.isFinite(delay) && delay >= 0) return Math.min(delay, MAX_RETRY_DELAY_MS);
  }
  return Math.min(baseDelay * 2 ** attempt + Math.random() * jitter, MAX_RETRY_DELAY_MS);
}

export type RetryOptions = {
  retries?: number;
  baseDelayMs?: number;
  jitterMs?: number;
};

export type JsonRequestInit = Omit<RequestInit, 'body'> & {
  body?: BodyInit | null;
  json?: unknown;
  errorMessage?: string;
  retry?: RetryOptions;
};

function sleep(ms: number, signal?: AbortSignal | null): Promise<void> {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, ms);
    const abort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    signal?.addEventListener('abort', abort, { once: true });
  });
}

function isRetryableError(err: unknown): err is Error {
  if (!err || typeof err !== 'object') return false;
  const e = err as Error & { name?: string };
  // Fetch throws TypeError on network failure
  return e.name === 'TypeError' || e.message === 'Failed to fetch';
}

function responseErrorMessage(body: string): string {
  try {
    const parsed = JSON.parse(body) as { error?: unknown; message?: unknown }
    if (typeof parsed.error === 'string' && parsed.error) return parsed.error
    if (typeof parsed.message === 'string' && parsed.message) return parsed.message
  } catch { }
  return body
}

function isRetryableStatus(status: number): boolean {
  return RETRYABLE_STATUSES.has(status);
}

export async function fetchWithRetry(input: RequestInfo | URL, init: RequestInit = {}, options: RetryOptions = {}): Promise<Response> {
  const method = (init.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
  const signal = init.signal ?? (input instanceof Request ? input.signal : undefined);
  const defaultRetries = SAFE_RETRY_METHODS.has(method) ? DEFAULT_READ_RETRIES : 0;
  const retries = typeof options.retries === 'number' && Number.isFinite(options.retries) ? Math.max(0, Math.floor(options.retries)) : defaultRetries;
  const baseDelay = typeof options.baseDelayMs === 'number' && Number.isFinite(options.baseDelayMs) ? Math.max(0, options.baseDelayMs) : DEFAULT_RETRY_BASE_DELAY_MS;
  const jitter = typeof options.jitterMs === 'number' && Number.isFinite(options.jitterMs) ? Math.max(0, options.jitterMs) : DEFAULT_RETRY_JITTER_MS;
  let attempt = 0;
  for (;;) {
    signal?.throwIfAborted();
    try {
      const r = await fetch(input, init);
      signal?.throwIfAborted();
      if (isRetryableStatus(r.status)) {
        if (attempt >= retries) return r;
        const delay = retryDelay(attempt, baseDelay, jitter, r);
        await sleep(delay, signal);
        attempt++;
        continue;
      }
      return r;
    } catch (e) {
      signal?.throwIfAborted();
      if (!isRetryableError(e) || attempt >= retries) throw e;
      const delay = retryDelay(attempt, baseDelay, jitter);
      await sleep(delay, signal);
      attempt++;
    }
  }
}

export async function requestJson<T>(
  input: RequestInfo | URL,
  options: JsonRequestInit = {},
): Promise<T> {
  const {
    body: rawBody,
    errorMessage,
    headers: rawHeaders,
    json,
    retry,
    ...init
  } = options;
  const headers = new Headers(rawHeaders);
  const body = json === undefined ? rawBody : JSON.stringify(json);
  if (json !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetchWithRetry(input, {
    credentials: 'include',
    ...init,
    headers,
    body,
  }, retry);
  if (!response.ok) {
    const responseMessage = responseErrorMessage(await response.text());
    throw new Error(errorMessage || responseMessage || `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}
