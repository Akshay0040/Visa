/**
 * B2C API TypeScript types
 *
 * These match the real upstream ApiBaseResponse<T> format:
 * - PascalCase field names
 * - Context + Response wrapper
 * - No old Response.json mock shapes
 *
 * Reference: JETT.VISA.B2C.Api/feat/b2c-wiring-week2
 */

// ─── Response envelope ───────────────────────────────────────────

export interface ApiResponseContext {
  StatusCode: number;
  TrackingId: string;
  Message: string;
  TransactionId: string;
}

export interface ApiBaseResponse<T> {
  Context: ApiResponseContext;
  Response: T;
}

// ─── Country (GET /v1/master/country) ────────────────────────────

export interface B2CCountry {
  Id: string;
  CountryName: string;
  IsoCode2: string;
  IsoCode3: string;
  Nationality: string;
  Continent: string;
  CurrencyCode: string;
  CurrencyName: string;
  DialingCode: string;
  TimeZone: string;
  LastUpdated: string;
  Flag: string;
  DestinationGroups: string[];
  Status: string;
}

export type CountryListResponse = ApiBaseResponse<B2CCountry[]>;

// ─── Visa Modes (GET /v1/master/visamodes) ───────────────────────

export interface B2CVisaMode {
  Code: string;
  Name: string;
  Description: string;
  Icon: string;
  Url: string;
  Priority: number;
}

export type VisaModesResponse = ApiBaseResponse<B2CVisaMode[]>;

// ─── Visa Purpose (GET /v1/master/visapurpose) ───────────────────

export interface B2CVisaPurpose {
  Id: string;
  Code: string;
  Name: string;
  Description: string;
  Synonyms: string[];
  Category: string;
  Status: string;
}

export type VisaPurposeResponse = ApiBaseResponse<B2CVisaPurpose[]>;

// ─── Top Destinations (GET /v1/home/topdestination) ──────────────

export interface B2CTopDestination {
  IsoCode2: string;
  Name: string;
  Type: string;
  Status: string;
  Images: { Filename: string }[];
  Description: string;
  VisaMode: string;
  VisaType: string;
  StartingPrice: number;
  Url: string;
  Currency: string;
  Continent: string;
  GetVisaDays: string;
}

export type TopDestinationsResponse = ApiBaseResponse<B2CTopDestination[]>;

// ─── Country Details (GET /v1/visa/country/details) ──────────────

export interface B2CThumbnail {
  Filename: string;
  Url: string;
  IsDefault: boolean;
}

export interface B2CCountryDetails {
  IsoCode2: string;
  CountryName: string;
  Continent: string;
  CurrencyCode: string;
  CurrencyName: string;
  DialingCode: string;
  TimeZone: string;
  FlagUrl: string;
  Description: string;
  Thumbnails: B2CThumbnail[];
  Videos: { Filename: string; Url: string; Description: string }[];
  Banners: B2CThumbnail[];
}

export type CountryDetailsResponse = ApiBaseResponse<B2CCountryDetails>;

// ─── Visa List (POST /v1/visa/list) ──────────────────────────────

export interface B2CVisaListFilter {
  Code: string;
  Name: string;
}

export interface B2CVisaListFilters {
  VisaMode: B2CVisaListFilter[];
  VisaPurpose: B2CVisaListFilter[];
  VisaDuration: B2CVisaListFilter[];
  VisaEntryType: B2CVisaListFilter[];
  VisaValidity: B2CVisaListFilter[];
  VisaStayWindow: B2CVisaListFilter[];
  Processing: B2CVisaListFilter[];
}

export interface B2CVisaInclusion {
  Title: string;
  Description: string;
}

export interface B2CVisaPricing {
  CurrencyCode: string;
  TotalAmount: number;
  PriceAdjustmentAmount: number;
  SellingPrice: {
    CurrencyCode: string;
    TotalAmount: number;
    Fees: number;
    TaxAmount: number;
    TaxPercent: number;
  };
  BuyingPrice: {
    TotalAmount: number;
    CurrencyCode: string;
    TaxableAmount: number;
    NonTaxableAmount: number;
    TaxPercent: number;
    TaxAmount: number;
  };
}

export interface B2CVisa {
  IsoCode2: string;
  CountryName: string;
  SkuId: string;
  VendorId: string;
  SkuCode: string;
  PurposeCode: string;
  Purpose: string;
  VisaModeCode: string;
  VisaMode: string;
  StayDurationCode: string;
  StayDuration: string;
  ValidityCode: string;
  Validity: string;
  EntryTypeCode: string;
  EntryType: string;
  ProcessingDays: { Min: number; Max: number };
  Inclusions: B2CVisaInclusion[];
  Exclusions: B2CVisaInclusion[];
  Terms: string[];
  FAQ: { Question: string; Answer: string }[];
  AvailableQuantity: number;
  MinLeadDays: number;
  DocumentsRequired: {
    DocumentCode: string;
    DocumentName: string;
    Description: string;
  }[];
  Pricing: B2CVisaPricing;
}

export interface B2CVisaListData {
  Filters: B2CVisaListFilters;
  Visas: B2CVisa[];
}

export type VisaListResponse = ApiBaseResponse<B2CVisaListData>;

// ─── SKU Details (POST /v1/visa/sku/details) ─────────────────────
// NOTE: This endpoint returns a raw combined object, NOT wrapped in ApiBaseResponse.
// The B2C proxy merges ChannelPricing + DestinationRule responses directly.

export interface SkuDetailsResponse {
  Pricing: unknown; // Raw ChannelPricing upstream response
  Rules: unknown;   // Raw DestinationRule upstream response
}

// ─── Request DTOs ────────────────────────────────────────────────

export interface VisaListRequest {
  Nationality: string;
  Residency: string;
  IsoCode2: string;
  EntityId: string;
  ChannelId: string;
}

export interface VisaDetailsRequest {
  Nationality: string;
  Residency: string;
  IsoCode2: string;
  EntityId: string;
  ChannelId: string;
  SkuId?: string;
  SkuCode?: string;
  EntryCode?: string;
  PurposeCode?: string;
  ValidityCode?: string;
  DurationCode?: string;
  StayWindowCode?: string;
  ProcessingCode?: string;
  VisaModeCode?: string;
}
