// Basic runtime configuration for scrapers and server

export interface RuntimeConfig {
  httpProxyHost: string;
  httpProxyPort: number;
  httpProxyUsername: string;
  httpProxyPassword: string;
  retry: number;
  retryDelay: number;
  dlsiteTimeout: number;
  hvdbTimeout: number;
  dataDir: string;
  coverDir: string;
  dbPath: string | null;
  maxCoverBytes: number;
  tempCoverTtlHours: number;
}

const env = process.env;
const DEFAULT_HTTP_RETRY_LIMIT = 5;
const DEFAULT_HTTP_RETRY_DELAY_MS = 2000;
const DEFAULT_SCRAPER_TIMEOUT_MS = 10_000;
const BYTES_PER_MIB = 1024 * 1024;
const DEFAULT_MAX_COVER_MIB = 10;
const DEFAULT_TEMP_COVER_TTL_HOURS = 24;

const toInt = (v: string | undefined, def: number): number => {
  const n = parseInt(v ?? '', 10);
  return Number.isFinite(n) ? n : def;
};

export const config: RuntimeConfig = {
  // Proxy for outgoing HTTP(S) requests (optional)
  httpProxyHost: env.HTTP_PROXY_HOST || '',
  httpProxyPort: toInt(env.HTTP_PROXY_PORT, 0),
  httpProxyUsername: env.HTTP_PROXY_USERNAME || '',
  httpProxyPassword: env.HTTP_PROXY_PASSWORD || '',

  // Retry policy
  retry: toInt(env.HTTP_RETRY_LIMIT, DEFAULT_HTTP_RETRY_LIMIT),
  retryDelay: toInt(env.HTTP_RETRY_DELAY_MS, DEFAULT_HTTP_RETRY_DELAY_MS),

  // Per-site timeouts
  dlsiteTimeout: toInt(env.DLSITE_TIMEOUT_MS, DEFAULT_SCRAPER_TIMEOUT_MS),
  hvdbTimeout: toInt(env.HVDB_TIMEOUT_MS, DEFAULT_SCRAPER_TIMEOUT_MS),

  // Media library
  dataDir: env.DATA_DIR || 'data',
  coverDir: env.COVER_DIR || 'cover',
  dbPath: env.DB_PATH || null, // if null, default to `${dataDir}/nekomimi.db`
  maxCoverBytes: Math.max(1, toInt(env.MAX_COVER_BYTES, DEFAULT_MAX_COVER_MIB * BYTES_PER_MIB)),
  tempCoverTtlHours: Math.max(1, toInt(env.TEMP_COVER_TTL_HOURS, DEFAULT_TEMP_COVER_TTL_HOURS)),
};
