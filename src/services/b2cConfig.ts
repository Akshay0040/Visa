/**
 * B2C API Configuration
 *
 * Week 2 discovery calls use JETT.VISA.B2C.Api directly with JWT bearer auth.
 * Keep this separate from the legacy OAuth1 gateway ApiService.
 *
 * Config resolution order:
 * 1. globalThis.__B2C_CONFIG__ for runtime/native/bootstrap injection
 * 2. process.env for bundlers/builds that expose env values
 * 3. app.json b2c config injected by index.js before App loads
 * 4. white-label config at src/config/whiteLabel/defaultConfig.ts or variants
 */

import { whiteLabelConfig } from '../config/whiteLabel/whiteLabel';

export type B2CRuntimeConfig = {
  B2C_BASE_URL?: string;
  B2C_API_BASE_URL?: string;
  B2C_CLIENT_ID?: string;
  B2C_CLIENT_SECRET?: string;
  B2C_LANGUAGE?: string;
  B2C_DEFAULT_NATIONALITY?: string;
  B2C_DEFAULT_RESIDENCY?: string;
  B2C_DEFAULT_CONTINENT?: string;
  B2C_ENTITY_ID?: string;
  B2C_CHANNEL_ID?: string;
  B2C_DOMAIN?: string;
  B2C_MARKET_DOMAIN?: string;
  B2C_ASSET_BASE_URL?: string;
  baseUrl?: string;
  clientId?: string;
  clientSecret?: string;
  language?: string;
  defaultNationality?: string;
  defaultResidency?: string;
  defaultContinent?: string;
  entityId?: string;
  channelId?: string;
  domain?: string;
  marketDomain?: string;
  assetBaseUrl?: string;
};

const runtimeConfig =
  ((globalThis as unknown as { __B2C_CONFIG__?: B2CRuntimeConfig })
    .__B2C_CONFIG__ ?? {}) as B2CRuntimeConfig;

const envConfig =
  (((globalThis as unknown as { process?: { env?: B2CRuntimeConfig } }).process
    ?.env ?? {}) as B2CRuntimeConfig);

const appConfig =
  ((globalThis as unknown as { __B2C_APP_CONFIG__?: B2CRuntimeConfig })
    .__B2C_APP_CONFIG__ ?? {}) as B2CRuntimeConfig;

const first = (...values: Array<string | undefined>): string | undefined =>
  values.find(value => typeof value === 'string' && value.trim().length > 0)?.trim();

const normalizeBaseUrl = (url?: string): string | undefined => {
  if (!url) return undefined;
  return url.endsWith('/') ? url : `${url}/`;
};

export const resolveB2CConfig = ({
  runtime = {},
  env = {},
  app = {},
  whiteLabel = {},
}: {
  runtime?: B2CRuntimeConfig;
  env?: B2CRuntimeConfig;
  app?: B2CRuntimeConfig;
  whiteLabel?: B2CRuntimeConfig;
}) => ({
  baseUrl: normalizeBaseUrl(
    first(
      runtime.B2C_BASE_URL,
      runtime.B2C_API_BASE_URL,
      runtime.baseUrl,
      env.B2C_BASE_URL,
      env.B2C_API_BASE_URL,
      env.baseUrl,
      app.B2C_BASE_URL,
      app.B2C_API_BASE_URL,
      app.baseUrl,
      whiteLabel.B2C_BASE_URL,
      whiteLabel.B2C_API_BASE_URL,
      whiteLabel.baseUrl,
    ),
  ),
  clientId:
    first(
      runtime.B2C_CLIENT_ID,
      runtime.clientId,
      env.B2C_CLIENT_ID,
      env.clientId,
      app.B2C_CLIENT_ID,
      app.clientId,
      whiteLabel.B2C_CLIENT_ID,
      whiteLabel.clientId,
    ) || '',
  clientSecret:
    first(
      runtime.B2C_CLIENT_SECRET,
      runtime.clientSecret,
      env.B2C_CLIENT_SECRET,
      env.clientSecret,
      app.B2C_CLIENT_SECRET,
      app.clientSecret,
      whiteLabel.B2C_CLIENT_SECRET,
      whiteLabel.clientSecret,
    ) || '',
  language:
    first(
      runtime.B2C_LANGUAGE,
      runtime.language,
      env.B2C_LANGUAGE,
      env.language,
      app.B2C_LANGUAGE,
      app.language,
      whiteLabel.B2C_LANGUAGE,
      whiteLabel.language,
    ) || 'en-US',
  defaultNationality:
    first(
      runtime.B2C_DEFAULT_NATIONALITY,
      runtime.defaultNationality,
      env.B2C_DEFAULT_NATIONALITY,
      env.defaultNationality,
      app.B2C_DEFAULT_NATIONALITY,
      app.defaultNationality,
      whiteLabel.B2C_DEFAULT_NATIONALITY,
      whiteLabel.defaultNationality,
    ) || '',
  defaultResidency:
    first(
      runtime.B2C_DEFAULT_RESIDENCY,
      runtime.defaultResidency,
      env.B2C_DEFAULT_RESIDENCY,
      env.defaultResidency,
      app.B2C_DEFAULT_RESIDENCY,
      app.defaultResidency,
      whiteLabel.B2C_DEFAULT_RESIDENCY,
      whiteLabel.defaultResidency,
    ) || '',
  defaultContinent:
    first(
      runtime.B2C_DEFAULT_CONTINENT,
      runtime.defaultContinent,
      env.B2C_DEFAULT_CONTINENT,
      env.defaultContinent,
      app.B2C_DEFAULT_CONTINENT,
      app.defaultContinent,
      whiteLabel.B2C_DEFAULT_CONTINENT,
      whiteLabel.defaultContinent,
    ) || '',
  entityId:
    first(
      runtime.B2C_ENTITY_ID,
      runtime.entityId,
      env.B2C_ENTITY_ID,
      env.entityId,
      app.B2C_ENTITY_ID,
      app.entityId,
      whiteLabel.B2C_ENTITY_ID,
      whiteLabel.entityId,
    ) || '69b8f6acee280d210873034b',
  channelId:
    first(
      runtime.B2C_CHANNEL_ID,
      runtime.channelId,
      env.B2C_CHANNEL_ID,
      env.channelId,
      app.B2C_CHANNEL_ID,
      app.channelId,
      whiteLabel.B2C_CHANNEL_ID,
      whiteLabel.channelId,
    ) || 'Musafir B2C',
  domain:
    first(
      runtime.B2C_DOMAIN,
      runtime.B2C_MARKET_DOMAIN,
      runtime.domain,
      runtime.marketDomain,
      env.B2C_DOMAIN,
      env.B2C_MARKET_DOMAIN,
      env.domain,
      env.marketDomain,
      app.B2C_DOMAIN,
      app.B2C_MARKET_DOMAIN,
      app.domain,
      app.marketDomain,
      whiteLabel.B2C_DOMAIN,
      whiteLabel.B2C_MARKET_DOMAIN,
      whiteLabel.domain,
      whiteLabel.marketDomain,
    ) || '',
  assetBaseUrl: normalizeBaseUrl(
    first(
      runtime.B2C_ASSET_BASE_URL,
      runtime.assetBaseUrl,
      env.B2C_ASSET_BASE_URL,
      env.assetBaseUrl,
      app.B2C_ASSET_BASE_URL,
      app.assetBaseUrl,
      whiteLabel.B2C_ASSET_BASE_URL,
      whiteLabel.assetBaseUrl,
    ),
  ),
});

const resolvedConfig = resolveB2CConfig({
  runtime: runtimeConfig,
  env: envConfig,
  app: appConfig,
  whiteLabel: whiteLabelConfig.api,
});

export const B2C_BASE_URL = resolvedConfig.baseUrl;

export const B2C_CLIENT_ID = resolvedConfig.clientId;

export const B2C_CLIENT_SECRET = resolvedConfig.clientSecret;

export const B2C_ENTITY_ID = resolvedConfig.entityId;
export const B2C_CHANNEL_ID = resolvedConfig.channelId;

export const B2C_DEFAULT_LANGUAGE = resolvedConfig.language;
export const B2C_DEFAULT_NATIONALITY = resolvedConfig.defaultNationality;
export const B2C_DEFAULT_RESIDENCY = resolvedConfig.defaultResidency;
export const B2C_DEFAULT_CONTINENT = resolvedConfig.defaultContinent;
export const B2C_DOMAIN = resolvedConfig.domain;
export const B2C_ASSET_BASE_URL = resolvedConfig.assetBaseUrl;
