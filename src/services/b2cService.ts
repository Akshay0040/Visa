/**
 * B2C API Service
 *
 * Typed methods for all 9 B2C endpoints.
 * Uses ApiService.request<T>() under the hood.
 *
 * When B2C is deployed, set B2C_BASE_URL in b2cConfig.ts
 * and swap component API calls from direct ApiService to these methods.
 *
 * All responses use the real upstream ApiBaseResponse<T> envelope
 * with PascalCase fields. Do NOT build against old Response.json shapes.
 */

import ApiService from './ApiService';
import { B2C_DEFAULT_LANGUAGE } from './b2cConfig';
import type {
  CountryListResponse,
  VisaModesResponse,
  VisaPurposeResponse,
  TopDestinationsResponse,
  CountryDetailsResponse,
  VisaListResponse,
  SkuDetailsResponse,
  VisaListRequest,
  VisaDetailsRequest,
} from './b2cTypes';

/** Build the standard ApiBaseRequest Context envelope */
function buildRequestContext() {
  return {
    UserAgent: 'MusafirVisaApp',
    TrackingId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    TransactionId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    IpAddress: '',
  };
}

// ─── Master endpoints ────────────────────────────────────────────

/** GET /v1/master/country — list all countries */
export async function getCountries(
  language: string = B2C_DEFAULT_LANGUAGE,
): Promise<CountryListResponse> {
  return ApiService.request<CountryListResponse>(
    `v1/master/country?language=${language}`,
    {},
    'GET',
    true,
  );
}

/** GET /v1/master/country/search — search countries by term */
export async function searchCountries(
  searchTerm: string,
  limit: number = 10,
  language: string = B2C_DEFAULT_LANGUAGE,
): Promise<CountryListResponse> {
  return ApiService.request<CountryListResponse>(
    `v1/master/country/search?search=${encodeURIComponent(searchTerm)}&limit=${limit}&language=${language}`,
    {},
    'GET',
    true,
  );
}

/** GET /v1/master/visamodes — all visa entry modes */
export async function getVisaModes(
  language: string = B2C_DEFAULT_LANGUAGE,
): Promise<VisaModesResponse> {
  return ApiService.request<VisaModesResponse>(
    `v1/master/visamodes?language=${language}`,
    {},
    'GET',
    true,
  );
}

/** GET /v1/master/visapurpose — all visa purposes */
export async function getVisaPurposes(
  language: string = B2C_DEFAULT_LANGUAGE,
): Promise<VisaPurposeResponse> {
  return ApiService.request<VisaPurposeResponse>(
    `v1/master/visapurpose?language=${language}`,
    {},
    'GET',
    true,
  );
}

// ─── Home endpoints ──────────────────────────────────────────────

/** GET /v1/home/topdestination — featured destinations */
export async function getTopDestinations(
  language: string = B2C_DEFAULT_LANGUAGE,
): Promise<TopDestinationsResponse> {
  return ApiService.request<TopDestinationsResponse>(
    `v1/home/topdestination?language=${language}`,
    {},
    'GET',
    true,
  );
}

// ─── Visa endpoints ──────────────────────────────────────────────

/** GET /v1/visa/country/details — country header + media */
export async function getCountryDetails(
  isoCode2: string,
  language: string = B2C_DEFAULT_LANGUAGE,
): Promise<CountryDetailsResponse> {
  return ApiService.request<CountryDetailsResponse>(
    `v1/visa/country/details?isoCode2=${isoCode2}&language=${language}`,
    {},
    'GET',
    true,
  );
}

/** GET /v1/visa/documents — required documents for destination */
export async function getDocuments(
  isoCode2: string,
  language: string = B2C_DEFAULT_LANGUAGE,
): Promise<unknown> {
  return ApiService.request(
    `v1/visa/documents?isoCode2=${isoCode2}&language=${language}`,
    {},
    'GET',
    true,
  );
}

/** POST /v1/visa/list — available visas with filters */
export async function getVisaList(
  request: VisaListRequest,
): Promise<VisaListResponse> {
  return ApiService.request<VisaListResponse>(
    'v1/visa/list',
    { Context: buildRequestContext(), Request: request },
    'POST',
    true,
  );
}

/** POST /v1/visa/sku/details — pricing + eligibility for a specific SKU */
export async function getSkuDetails(
  request: VisaDetailsRequest,
): Promise<SkuDetailsResponse> {
  return ApiService.request<SkuDetailsResponse>(
    'v1/visa/sku/details',
    { Context: buildRequestContext(), Request: request },
    'POST',
    true,
  );
}
