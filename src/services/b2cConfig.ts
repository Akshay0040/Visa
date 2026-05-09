/**
 * B2C API Configuration
 *
 * Week 2 discovery calls use JETT.VISA.B2C.Api directly with JWT bearer auth.
 * Keep this separate from the legacy OAuth1 gateway ApiService.
 *
 * Config resolution order:
 * 1. globalThis.__B2C_CONFIG__ for runtime/native bootstrap injection
 * 2. process.env for bundlers/builds that expose env values
 * 3. white-label config at src/config/whiteLabel/defaultConfig.ts or variants
 */

import { whiteLabelConfig } from '../config/whiteLabel/whiteLabel';

type B2CRuntimeConfig = {
  B2C_BASE_URL?: string;
  B2C_CLIENT_ID?: string;
  B2C_CLIENT_SECRET?: string;
};

const runtimeConfig =
  ((globalThis as unknown as { __B2C_CONFIG__?: B2CRuntimeConfig })
    .__B2C_CONFIG__ ?? {}) as B2CRuntimeConfig;

const envConfig =
  (((globalThis as unknown as { process?: { env?: B2CRuntimeConfig } }).process
    ?.env ?? {}) as B2CRuntimeConfig);

const normalizeBaseUrl = (url?: string): string | undefined => {
  if (!url) return undefined;
  return url.endsWith('/') ? url : `${url}/`;
};

export const B2C_BASE_URL = normalizeBaseUrl(
  runtimeConfig.B2C_BASE_URL ||
    envConfig.B2C_BASE_URL ||
    whiteLabelConfig.api.b2c?.baseUrl,
);

export const B2C_CLIENT_ID =
  runtimeConfig.B2C_CLIENT_ID ||
  envConfig.B2C_CLIENT_ID ||
  whiteLabelConfig.api.b2c?.clientId ||
  '';

export const B2C_CLIENT_SECRET =
  runtimeConfig.B2C_CLIENT_SECRET ||
  envConfig.B2C_CLIENT_SECRET ||
  whiteLabelConfig.api.b2c?.clientSecret ||
  '';

// Default entity and channel — should move to env-specific config
// when multiple entities/channels are supported.
// TODO: move to environment config (e.g. react-native-config)
export const B2C_ENTITY_ID = '690ad718c3599f253833c901';
export const B2C_CHANNEL_ID = 'CHA-001';

// Default language
export const B2C_DEFAULT_LANGUAGE = 'en-US';
