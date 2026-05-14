/**
 * B2C API Configuration
 *
 * The B2C API is a thin HTTP proxy — no direct MongoDB access.
 * It forwards requests to upstream platform services and returns
 * responses in the real ApiBaseResponse<T> format.
 *
 * Status: NOT deployed yet. URL will be set when live.
 */

// B2C API base URL — set per environment when deployed.
// Until then, components use the existing SaaS gateway via ApiService.
export const B2C_BASE_URL: string | undefined = undefined;

// Default entity and channel — should move to env-specific config
// when multiple entities/channels are supported.
// TODO: move to environment config (e.g. react-native-config)
export const B2C_ENTITY_ID = '690ad718c3599f253833c901';
export const B2C_CHANNEL_ID = 'CHA-001';

// Default language
export const B2C_DEFAULT_LANGUAGE = 'en-US';
