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

export interface B2CToken {
  AccessToken: string;
  RefreshToken: string;
  ExpiresInSeconds: number;
}

export interface B2CContentMap<T> {
  [language: string]: T | undefined;
}

export interface B2CCountryContent {
  Name?: string;
  Nationality?: string;
  Demonym?: string;
  Acronyms?: string[];
  Terms?: string[];
}

export interface B2CCountry {
  Id?: string;
  Codes?: {
    IsoCode2?: string;
    IsoCode3?: string;
    IsdCode?: string;
  };
  ContinentCode?: string;
  DestinationGroups?: string[];
  Currency?: {
    Code?: string;
    Symbol?: string;
    DisplayName?: Record<string, string>;
  };
  Flag?: string;
  Status?: string;
  Contents?: B2CContentMap<B2CCountryContent>;
}

export interface B2CVisaMode {
  Id?: string;
  Code?: string;
  Icon?: string;
  Status?: string;
  Contents?: B2CContentMap<{
    Name?: string;
    Description?: string;
  }>;
}

export interface B2CVisaPurpose {
  Id?: string;
  Code?: string;
  Category?: string;
  Status?: string;
  Contents?: B2CContentMap<{
    Name?: string;
    Description?: string;
    Synonyms?: string[];
  }>;
}

export interface B2CImageInfo {
  Filename?: string;
}

export interface B2CTopDestination {
  IsoCode2?: string;
  Name?: string;
  ContinentCode?: string;
  Type?: string;
  Order?: number;
  Images?: B2CImageInfo[];
  VisaMode?: string;
  VisaType?: string;
  GetVisaDays?: number;
  Unit?: string;
  StartingPrice?: number;
  VisaProcessed?: number;
  Description?: string;
  Label?: string;
  ApplyTo?: string[];
}

export interface B2CTopDestinationsData {
  Destinations?: B2CTopDestination[];
  VisaModes?: B2CVisaMode[];
}

export interface B2CDestinationCard {
  Id?: string;
  IsoCode2?: string;
  CountryName?: string;
  Name?: string;
  Continent?: string;
  ContinentCode?: string;
  Images?: B2CImageInfo[];
  Image?: string;
  StartingPrice?: number;
  Price?: number;
  GetVisaDays?: number;
  Time?: string;
  Unit?: string;
  VisaMode?: string;
  VisaType?: string;
}

export interface B2CCountryDetailsSku {
  SkuId?: string;
  Code?: string;
  IsPrimary?: boolean;
  VisaMode?: string;
  Purpose?: string;
  EntryType?: string;
  TravelerType?: string;
  Processing?: string;
  Validity?: string;
  StayDuration?: string;
  StayWindow?: string;
  Inclusions?: string[];
  Exclusions?: string[];
}

export interface B2CCountryDetails {
  IsoCode2?: string;
  Name?: string;
  EntityIds?: string[];
  Images?: B2CImageInfo[];
  GetVisaDays?: number;
  Unit?: string;
  VisaProcessed?: number;
  Label?: string;
  Description?: string;
  StartingPrice?: number;
  VisaMode?: string;
  AppliedBefore?: string;
  EstimatedDelivery?: string;
  TimeAbbreviation?: string;
  Skus?: B2CCountryDetailsSku[];
  Processing?: string;
  Terms?: string[];
  Country?: Pick<
    B2CCountry,
    'Codes' | 'ContinentCode' | 'DestinationGroups' | 'Currency' | 'Flag'
  >;
}

export interface B2CDocument {
  Code?: string;
  Name?: string;
  Description?: string;
  Notes?: string[];
  Icon?: string;
  IsMandatory?: boolean;
  IsOcrSupported?: boolean;
  Status?: string;
}

export interface B2CDocumentsData {
  IsoCode2?: string;
  Name?: string;
  Nationality?: string;
  Documents?: B2CDocument[];
}

export interface B2CVisaStep {
  Step?: number;
  Icon?: string;
  Title?: string;
  Description?: string;
}

export interface B2CVisaStepsData {
  IsoCode2?: string;
  CountryName?: string;
  Caption?: string;
  Steps?: B2CVisaStep[];
}

export interface B2CVisaSku {
  Id?: string;
  Code?: string;
  IsoCode2?: string;
  IsPrimary?: boolean;
  Status?: string;
  TravelerType?: string;
  Purpose?: string;
  EntryType?: string;
  Validity?: string;
  StayDuration?: string;
  VisaMode?: string;
  StayWindow?: string;
  Processing?: string;
  IsConfigured?: boolean;
  Inclusions?: string[];
  Exclusions?: string[];
}

export interface B2CSkuDetailsData {
  Pricing?: {
    Skus?: B2CVisaSku[];
    Inventory?: B2CVendorSkuInventory[];
    ChannelPricing?: B2CSkuChannelPricing[];
  };
  Rules?: {
    VisaModeRules?: unknown[];
    DocumentRules?: unknown[];
    PricingAdjustments?: unknown[];
  };
}

export interface B2CPriceInfo {
  CurrencyCode?: string;
  TotalAmount?: number;
  Fees?: number;
  TaxAmount?: number;
  TaxPercent?: number;
  TaxableAmount?: number;
  NonTaxableAmount?: number;
}

export interface B2CSkuChannelPricing {
  Id?: string;
  ChannelId?: string;
  EntityId?: string;
  SkuId?: string;
  VendorId?: string;
  SellingPrice?: B2CPriceInfo;
  BuyingPrice?: B2CPriceInfo;
  Status?: string;
}

export interface B2CVendorSkuInventory {
  Id?: string;
  EntityId?: string;
  SkuId?: string;
  AvailableQuantity?: number;
  ProcessingDays?: {
    Min?: number;
    Max?: number;
  };
  MinLeadDays?: number;
  Status?: string;
}

export type CountryListResponse = ApiBaseResponse<B2CCountry[]>;
export type VisaModesResponse = ApiBaseResponse<B2CVisaMode[]>;
export type VisaPurposeResponse = ApiBaseResponse<B2CVisaPurpose[]>;
export type TopDestinationsResponse = ApiBaseResponse<B2CTopDestinationsData>;
export type DestinationGridResponse = ApiBaseResponse<B2CDestinationCard[]>;
export type DestinationsByVisaModeResponse = ApiBaseResponse<B2CDestinationCard[]>;
export type CountryDetailsResponse = ApiBaseResponse<B2CCountryDetails>;
export type DocumentsResponse = ApiBaseResponse<B2CDocumentsData>;
export type VisaStepsResponse = ApiBaseResponse<B2CVisaStepsData>;
export type VisaListResponse = ApiBaseResponse<B2CVisaSku[]>;
export type SkuDetailsResponse = ApiBaseResponse<B2CSkuDetailsData>;

export interface VisaListRequest {
  Nationality?: string;
  Residency?: string;
  IsoCode2: string;
  EntityId?: string;
  ChannelId?: string;
}

export interface VisaDetailsRequest extends VisaListRequest {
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
