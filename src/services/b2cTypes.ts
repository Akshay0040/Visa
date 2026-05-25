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
  FileName?: string;
  Url?: string;
  ImageUrl?: string;
  Kind?: string;
  IsDefault?: boolean;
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
  AdjustedTotalAmount?: number;
  AppliedAdjustment?: number;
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

// /v1/homepage aggregate. Collapses what the FE used to fan out as ~6 calls
// (countries + flat destinations + per-continent destinations + per-continent
// top-only + visa modes + processing times) into one BE round-trip. Match the
// BE record shape in JETT.VISA.B2C.Api DTOs/DestinationDiscoveryResponses.cs;
// PascalCase keys, dictionary-keyed by ISO2 / continent for direct indexing.
export interface DestinationSkuSummary {
  Code?: string;
  VisaMode?: string;
  VisaType?: string;
  Processing?: string;
  IsPrimary?: boolean;
  Price?: number;
  CurrencyCode?: string;
  ProcessingId?: string;
  ProcessingMinDays?: number;
  ProcessingMaxDays?: number;
  ProcessingLabel?: string;
  Label?: string;
}

export interface DestinationSummary {
  IsoCode2?: string;
  Name?: string;
  ContinentCode?: string;
  VisaMode?: string;
  VisaType?: string;
  Images?: B2CImageInfo[];
  Image?: string;
  // Price the FE renders on the card. Already channel/entity-gated and adjusted
  // by the B2C API; do not recalculate it from raw SellingPrice on the client.
  // If 0/missing, the destination has no priced offer; render "Unavailable",
  // never a fabricated zero price.
  StartingPrice: number;
  Price: number;
  CurrencyCode?: string;
  GetVisaDays?: number;
  Time?: string | number;
  Unit?: string;
  Skus?: DestinationSkuSummary[];
}

export interface DestinationDiscoveryResponse {
  Destinations: Record<string, DestinationSummary>;
  ProcessingTime: ProcessingTimeOption[];
}

export interface VisaModeOption {
  Code?: string;
  Name?: string;
  Icon?: string;
  Count: number;
}

export interface DestinationVisaModesResponse {
  VisaModesApplicable: VisaModeOption[];
}

export interface ProcessingTimeOption {
  Id: string;
  Label: string;
  MinDays?: number;
  MaxDays?: number;
  Count: number;
}

export interface DestinationProcessingTimesResponse {
  ProcessingTime: ProcessingTimeOption[];
}

export interface HomepageAggregateResponse {
  Countries: B2CCountry[];
  Destinations: DestinationDiscoveryResponse;
  DestinationsByContinent: Record<string, DestinationDiscoveryResponse>;
  TopDestinationsByContinent: Record<string, DestinationDiscoveryResponse>;
  VisaModes: DestinationVisaModesResponse;
  ProcessingTime: DestinationProcessingTimesResponse;
  // Per-section failure isolation. Non-empty means one or more sub-queries
  // failed and that section was filled with an empty default. Surface a soft
  // "some content unavailable" hint instead of rendering the whole page as
  // broken.
  Warnings: string[];
}

export type HomepageResponse = ApiBaseResponse<HomepageAggregateResponse>;

export type CountryListResponse = ApiBaseResponse<B2CCountry[]>;
export type VisaModesResponse = ApiBaseResponse<B2CVisaMode[]>;
export type VisaPurposeResponse = ApiBaseResponse<B2CVisaPurpose[]>;
export type CountryDetailsResponse = ApiBaseResponse<B2CCountryDetails>;
export type DocumentsResponse = ApiBaseResponse<B2CDocumentsData>;
export type VisaStepsResponse = ApiBaseResponse<B2CVisaStepsData>;
export type VisaListResponse = ApiBaseResponse<B2CVisaSku[]>;
export type SkuDetailsResponse = ApiBaseResponse<B2CSkuDetailsData>;

export interface PdpHeader {
  IsoCode2?: string;
  Name?: string;
  Label?: string;
  Description?: string;
  Images?: B2CImageInfo[];
  StartingPrice?: number;
  CurrencyCode?: string;
  ProcessingLabel?: string;
  GetVisaDays?: number;
  AppliedBefore?: string;
  EstimatedDelivery?: string;
  TimeAbbreviation?: string;
  VisaProcessed?: number;
}

export interface PdpTravelerPrice {
  SkuId?: string;
  SkuCode?: string;
  TravelerType?: string;
  Label?: string;
  AgeLabel?: string;
  Price?: number;
  CurrencyCode?: string;
  IsRepresentative?: boolean;
}

export interface PdpFaq {
  Question?: string;
  Answer?: string;
  Category?: string;
}

export interface PdpPriceItem {
  Title?: string;
  Description?: string;
}

export type PdpPriceItemValue = string | PdpPriceItem;

export interface PdpVisaOption {
  SkuId?: string;
  SkuCode?: string;
  Title?: string;
  DifferentiatorLabel?: string;
  Price?: number;
  CurrencyCode?: string;
  IsPrimary?: boolean;
  VisaModeCode?: string;
  VisaModeLabel?: string;
  PurposeCode?: string;
  PurposeLabel?: string;
  StayDurationCode?: string;
  StayDurationLabel?: string;
  ValidityCode?: string;
  ValidityLabel?: string;
  EntryTypeCode?: string;
  EntryTypeLabel?: string;
  StayWindowCode?: string;
  StayWindowLabel?: string;
  ProcessingCode?: string;
  ProcessingName?: string;
  ProcessingLabel?: string;
  ProcessingMinDays?: number;
  ProcessingMaxDays?: number;
  GetVisaDays?: number;
  Inclusions?: PdpPriceItemValue[];
  Exclusions?: PdpPriceItemValue[];
  Terms?: string[];
  Faqs?: PdpFaq[];
  TravelerPrices?: PdpTravelerPrice[];
}

export interface PdpVisaGroup {
  GroupKey?: string;
  Title?: string;
  GroupBy?: string;
  StartingPrice?: number;
  CurrencyCode?: string;
  ProcessingLabel?: string;
  Options?: PdpVisaOption[];
}

export interface PdpDocument {
  Code?: string;
  Name?: string;
  Description?: string;
  Notes?: string;
  Icon?: string;
  IsMandatory?: boolean;
  IsOcrSupported?: boolean;
  Status?: string;
}

export interface PdpDocuments {
  IsoCode2?: string;
  CountryName?: string;
  Nationality?: string;
  Documents?: PdpDocument[];
}

export interface PdpStep {
  Step?: number;
  Icon?: string;
  Title?: string;
  Description?: string;
  DurationLabel?: string;
}

export interface PdpSteps {
  IsoCode2?: string;
  CountryName?: string;
  Caption?: string;
  TotalTimelineLabel?: string;
  Disclaimer?: string;
  Steps?: PdpStep[];
}

export interface PdpAppointmentCity {
  Id?: string;
  Name?: string;
  DateLabel?: string;
  AvailabilityLabel?: string;
  SlotCount?: number;
  IsPrimary?: boolean;
}

export interface PdpAppointmentSlot {
  Id?: string;
  EntityId?: string;
  CountryTo?: string;
  Category?: string;
  Subcategory?: string;
  VisaCategory?: string;
  VacCode?: string;
  SkuId?: string;
  SkuCode?: string;
  SkuTitle?: string;
  SkuDifferentiatorLabel?: string;
  SkuPrice?: number;
  SkuCurrencyCode?: string;
  SkuPriceLabel?: string;
  SkuPurposeLabel?: string;
  SkuStayDurationLabel?: string;
  SkuValidityLabel?: string;
  SkuEntryTypeLabel?: string;
  SkuStayWindowLabel?: string;
  SkuProcessingLabel?: string;
  SkuGetVisaDays?: number;
  CityCount?: number;
  SlotCount?: number;
  Cities?: PdpAppointmentCity[];
  Title?: string;
  DateLabel?: string;
  PriceLabel?: string;
  LocationLabel?: string;
  AvailabilityLabel?: string;
  SubtitleLabel?: string;
  IsSelected?: boolean;
}

export interface PdpOtherVisaOption {
  CountryCode2?: string;
  CountryCode3?: string;
  CountryName?: string;
  Flag?: string;
  AvailabilityLabel?: string;
  DateLabel?: string;
  LocationLabel?: string;
  VisaLabel?: string;
  EligibilityLabel?: string;
  Href?: string;
}

export interface PdpAppointmentAvailability {
  Title?: string;
  Subtitle?: string;
  CityButtonLabel?: string;
  SeeMoreLabel?: string;
  EmptyStateLabel?: string;
  Slots?: PdpAppointmentSlot[];
  OtherVisaOptionsTitle?: string;
  OtherVisaOptionsSubtitle?: string;
  OtherVisaOptions?: PdpOtherVisaOption[];
}

export interface PdpAggregateResponse {
  Header?: PdpHeader;
  VisaGroups?: PdpVisaGroup[];
  SelectedOptionCode?: string;
  Documents?: PdpDocuments;
  Steps?: PdpSteps;
  Terms?: string[];
  Faqs?: PdpFaq[];
  RequiresAppointment?: boolean;
  AppointmentAvailability?: PdpAppointmentAvailability;
  Warnings?: string[];
}

export type PdpResponse = ApiBaseResponse<PdpAggregateResponse>;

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
}
