/**
 * B2C AI Assistant configuration.
 *
 * The assistant (JETT.VISA.Assistant.Api) is a stateless phase-1 discovery
 * service, separate from the B2C gateway. It needs only a base URL — no client
 * credentials and no JWT (the optional X-Assistant-Key is a deployed-env
 * gateway secret, not a mobile concern).
 *
 * Resolution order mirrors b2cConfig.ts:
 *   1. globalThis.__ASSISTANT_CONFIG__      runtime / native / bootstrap
 *   2. process.env                          bundler-injected values
 *   3. app.json `assistant` block           injected by index.js before App loads
 */

export type AssistantRuntimeConfig = {
  ASSISTANT_BASE_URL?: string;
  baseUrl?: string;
};

const runtimeConfig =
  ((globalThis as unknown as { __ASSISTANT_CONFIG__?: AssistantRuntimeConfig })
    .__ASSISTANT_CONFIG__ ?? {}) as AssistantRuntimeConfig;

const envConfig = (((globalThis as unknown as {
  process?: { env?: AssistantRuntimeConfig };
}).process?.env ?? {}) as AssistantRuntimeConfig);

const appConfig =
  ((globalThis as unknown as { __ASSISTANT_APP_CONFIG__?: AssistantRuntimeConfig })
    .__ASSISTANT_APP_CONFIG__ ?? {}) as AssistantRuntimeConfig;

const first = (...values: Array<string | undefined>): string | undefined =>
  values.find(value => typeof value === 'string' && value.trim().length > 0)?.trim();

// Keep a single trailing slash so endpointUrl() can append the leading-slash-
// stripped path cleanly — same contract b2cConfig/b2cService use.
const normalizeBaseUrl = (url?: string): string => {
  if (!url) return '';
  return url.endsWith('/') ? url : `${url}/`;
};

export const ASSISTANT_BASE_URL = normalizeBaseUrl(
  first(
    runtimeConfig.ASSISTANT_BASE_URL,
    runtimeConfig.baseUrl,
    envConfig.ASSISTANT_BASE_URL,
    envConfig.baseUrl,
    appConfig.ASSISTANT_BASE_URL,
    appConfig.baseUrl,
  ),
);

export const ASSISTANT_DEFAULT_LOCALE = 'en-US';
