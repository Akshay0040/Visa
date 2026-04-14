/**
 * B2C API Configuration
 *
 * The B2C API is a thin HTTP proxy — no direct MongoDB access.
 * It forwards requests to upstream platform services and returns
 * responses in the real ApiBaseResponse<T> format.
 *
 * Status: NOT deployed yet. URL will be set when live.
 */

// B2C API base URL — empty until deployed
// Dev:     https://jettvisa.dev.api.musafirbiz.com/
// QA:      https://jettvisa.qa.api.musafirbiz.com/
// UAT:     https://jettvisa.uat.api.musafirbiz.com/
export const B2C_BASE_URL = '';

// Default entity and channel for B2C requests
export const B2C_ENTITY_ID = '690ad718c3599f253833c901';
export const B2C_CHANNEL_ID = 'CHA-001';

// Default language
export const B2C_DEFAULT_LANGUAGE = 'en-US';
