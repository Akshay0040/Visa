import axios, { AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  B2C_ASSET_BASE_URL,
  B2C_BASE_URL,
  B2C_CHANNEL_ID,
  B2C_CLIENT_ID,
  B2C_CLIENT_SECRET,
  B2C_DEFAULT_LANGUAGE,
  B2C_DOMAIN,
  B2C_ENTITY_ID,
} from './b2cConfig';
import type {
  ApiBaseResponse,
  B2CCountry,
  B2CCountryDetails,
  B2CDocumentsData,
  B2CSkuDetailsData,
  B2CVisaMode,
  B2CVisaSku,
  B2CVisaStepsData,
  B2CToken,
  CountryDetailsResponse,
  CountryListResponse,
  HomepageAggregateResponse,
  HomepageResponse,
  PdpAggregateResponse,
  PdpDocuments,
  PdpHeader,
  PdpResponse,
  PdpSteps,
  PdpVisaOption,
  SkuDetailsResponse,
  VisaDetailsRequest,
  VisaListRequest,
  VisaListResponse,
  VisaModesResponse,
  VisaPurposeResponse,
} from './b2cTypes';

type B2CImageLike = {
  Filename?: string;
  Url?: string;
  ImageUrl?: string;
};

const TOKEN_STORAGE_KEY = 'b2c.jwt.tokens.v1';
const EXPIRY_SKEW_MS = 60 * 1000;

type StoredToken = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

type B2CMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

let refreshPromise: Promise<StoredToken> | null = null;

const requireConfig = () => {
  if (!B2C_BASE_URL || !B2C_CLIENT_ID || !B2C_CLIENT_SECRET) {
    throw new Error(
      'B2C API is not configured. Set B2C_BASE_URL, B2C_CLIENT_ID, and B2C_CLIENT_SECRET.',
    );
  }
};

const endpointUrl = (endpoint: string) => {
  requireConfig();
  return `${B2C_BASE_URL}${endpoint.replace(/^\/+/, '')}`;
};

const normalizeLanguage = (language = B2C_DEFAULT_LANGUAGE) =>
  /^[a-z]{2}-[A-Z]{2}$/.test(language) ? language : B2C_DEFAULT_LANGUAGE;

const isAbsoluteUrl = (value: string) => /^https?:\/\//i.test(value);

export const resolveB2CImageUri = (
  image?: string | null,
  images?: B2CImageLike[] | null,
) => {
  const candidate =
    image?.trim() ||
    images?.find(item => item.Url?.trim() || item.ImageUrl?.trim() || item.Filename?.trim());

  const raw =
    typeof candidate === 'string'
      ? candidate
      : candidate?.Url?.trim() ||
        candidate?.ImageUrl?.trim() ||
        candidate?.Filename?.trim() ||
        '';

  if (!raw) return '';
  if (isAbsoluteUrl(raw)) return raw;
  if (B2C_ASSET_BASE_URL) return `${B2C_ASSET_BASE_URL}${raw.replace(/^\/+/, '')}`;

  // Current B2C QA data often returns only asset filenames. A bare filename is
  // not a loadable React Native URI, so let callers use their existing fallback
  // image instead of rendering a gray failed network image.
  return '';
};

const readStoredToken = async (): Promise<StoredToken | null> => {
  const raw = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as StoredToken;
  } catch {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    return null;
  }
};

const writeStoredToken = async (token: B2CToken): Promise<StoredToken> => {
  const stored: StoredToken = {
    accessToken: token.AccessToken,
    refreshToken: token.RefreshToken,
    expiresAt: Date.now() + token.ExpiresInSeconds * 1000,
  };

  await AsyncStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(stored));
  return stored;
};

const requestToken = async (): Promise<StoredToken> => {
  requireConfig();
  const response = await axios.post<ApiBaseResponse<B2CToken>>(
    endpointUrl('/v1/auth/token'),
    {
      ClientId: B2C_CLIENT_ID,
      ClientSecret: B2C_CLIENT_SECRET,
    },
    { headers: { 'Content-Type': 'application/json' }, timeout: 10000 },
  );

  return writeStoredToken(response.data.Response);
};

const refreshToken = async (stored: StoredToken): Promise<StoredToken> => {
  const response = await axios.post<ApiBaseResponse<B2CToken>>(
    endpointUrl('/v1/auth/refresh'),
    {
      AccessToken: stored.accessToken,
      RefreshToken: stored.refreshToken,
    },
    { headers: { 'Content-Type': 'application/json' }, timeout: 10000 },
  );

  return writeStoredToken(response.data.Response);
};

const getValidToken = async (): Promise<StoredToken> => {
  const stored = await readStoredToken();
  if (stored && stored.expiresAt - EXPIRY_SKEW_MS > Date.now()) {
    return stored;
  }

  if (stored?.refreshToken) {
    if (!refreshPromise) {
      refreshPromise = refreshToken(stored).finally(() => {
        refreshPromise = null;
      });
    }

    try {
      return await refreshPromise;
    } catch {
      await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }

  return requestToken();
};

const buildRequestContext = () => ({
  UserAgent: 'MusafirVisaApp',
  TrackingId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  TransactionId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  IpAddress: '',
});

const commercialRequestFields = () => ({
  ...(B2C_ENTITY_ID ? { EntityId: B2C_ENTITY_ID } : {}),
  ...(!B2C_DOMAIN && B2C_CHANNEL_ID ? { ChannelId: B2C_CHANNEL_ID } : {}),
});

const commercialQueryParams = (
  entityId = B2C_ENTITY_ID,
  channelId = B2C_CHANNEL_ID,
) => [
  entityId ? `entityId=${encodeURIComponent(entityId)}` : '',
  !B2C_DOMAIN && channelId ? `channelId=${encodeURIComponent(channelId)}` : '',
];

const request = async <T>(
  endpoint: string,
  method: B2CMethod = 'GET',
  payload?: unknown,
  hasRetried = false,
): Promise<T> => {
  const token = await getValidToken();

  const config: AxiosRequestConfig = {
    url: endpointUrl(endpoint),
    method,
    data: method !== 'GET' && method !== 'DELETE' ? payload : undefined,
    params: method === 'GET' ? payload : undefined,
    headers: {
      Authorization: `Bearer ${token.accessToken}`,
      'Content-Type': 'application/json',
      ...(B2C_ENTITY_ID ? { 'X-Entity-Id': B2C_ENTITY_ID } : {}),
      ...(B2C_DOMAIN ? { 'X-B2C-Domain': B2C_DOMAIN } : {}),
    },
    timeout: 10000,
  };

  try {
    const response = await axios.request<T>(config);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 401 && !hasRetried) {
      if (!refreshPromise) {
        refreshPromise = refreshToken(token).finally(() => {
          refreshPromise = null;
        });
      }
      try {
        await refreshPromise;
      } catch {
        await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
        await requestToken();
      }
      return request<T>(endpoint, method, payload, true);
    }

    throw error?.response?.data || error;
  }
};

const languageParam = (language = B2C_DEFAULT_LANGUAGE) =>
  `language=${encodeURIComponent(normalizeLanguage(language))}`;

// One-shot homepage aggregate. Replaces what used to be 6+ parallel fetches
// (countries, flat destinations, per-continent destinations × 7, per-continent
// top-only destinations × 7, visa modes, processing times). Pricing on the
// returned DestinationSummary is already gated by ACTIVE SkuChannelPricing for
// the resolved (ChannelId, EntityId) — do NOT re-filter or re-fetch per
// destination on the FE.
export const getHomepage = async (
  nationality: string,
  residency: string,
  language = B2C_DEFAULT_LANGUAGE,
  entityId = B2C_ENTITY_ID,
  channelId = B2C_CHANNEL_ID,
): Promise<HomepageAggregateResponse> => {
  const params = [
    nationality ? `nat=${encodeURIComponent(nationality)}` : '',
    residency ? `res=${encodeURIComponent(residency)}` : '',
    `language=${encodeURIComponent(normalizeLanguage(language))}`,
    entityId ? `entityId=${encodeURIComponent(entityId)}` : '',
    B2C_DOMAIN
      ? `domain=${encodeURIComponent(B2C_DOMAIN)}`
      : channelId
        ? `channelId=${encodeURIComponent(channelId)}`
        : '',
  ]
    .filter(Boolean)
    .join('&');

  const response = await request<HomepageResponse>(`/v1/homepage?${params}`);
  return response.Response;
};

export const getCountries = (language = B2C_DEFAULT_LANGUAGE) =>
  request<CountryListResponse>(`/v1/master/country?${languageParam(language)}`);

export const searchCountries = (
  searchTerm: string,
  limit = 10,
  language = B2C_DEFAULT_LANGUAGE,
) =>
  request<CountryListResponse>(
    `/v1/master/country/search?search=${encodeURIComponent(
      searchTerm,
    )}&limit=${limit}&${languageParam(language)}`,
  );

export const getVisaModes = (language = B2C_DEFAULT_LANGUAGE) =>
  request<VisaModesResponse>(`/v1/master/visamodes?${languageParam(language)}`);

export const getVisaPurposes = (language = B2C_DEFAULT_LANGUAGE) =>
  request<VisaPurposeResponse>(
    `/v1/master/visapurpose?${languageParam(language)}`,
  );

export const getVisaList = (requestBody: VisaListRequest) =>
  request<VisaListResponse>('/v1/visa/list', 'POST', {
    Context: buildRequestContext(),
    Request: {
      ...commercialRequestFields(),
      ...requestBody,
      IsoCode2: requestBody.IsoCode2?.toUpperCase(),
      Nationality: requestBody.Nationality?.toUpperCase() || '',
      Residency: requestBody.Residency?.toUpperCase() || '',
    },
  });

export const getSkuDetails = (requestBody: VisaDetailsRequest) =>
  request<SkuDetailsResponse>('/v1/visa/sku/details', 'POST', {
    Context: buildRequestContext(),
    Request: {
      ...commercialRequestFields(),
      ...requestBody,
      IsoCode2: requestBody.IsoCode2?.toUpperCase(),
      Nationality: requestBody.Nationality?.toUpperCase() || '',
      Residency: requestBody.Residency?.toUpperCase() || '',
    },
  });

export const getVisaPdp = async ({
  isoCode2,
  nationality,
  residency,
  language = B2C_DEFAULT_LANGUAGE,
  entityId = B2C_ENTITY_ID,
  channelId = B2C_CHANNEL_ID,
}: {
  isoCode2: string;
  nationality?: string;
  residency?: string;
  language?: string;
  entityId?: string;
  channelId?: string;
}): Promise<PdpAggregateResponse> => {
  const params = [
    isoCode2 ? `isoCode2=${encodeURIComponent(isoCode2.toUpperCase())}` : '',
    nationality ? `nat=${encodeURIComponent(nationality.toUpperCase())}` : '',
    residency ? `res=${encodeURIComponent(residency.toUpperCase())}` : '',
    `language=${encodeURIComponent(normalizeLanguage(language))}`,
    ...commercialQueryParams(entityId, channelId),
  ]
    .filter(Boolean)
    .join('&');

  const response = await request<PdpResponse>(`/v1/visa/pdp?${params}`);
  return response.Response;
};

const getContent = <T>(
  item: { Contents?: Record<string, T | undefined> },
  language: string,
) => item.Contents?.[language] || item.Contents?.[B2C_DEFAULT_LANGUAGE];

const flagUrl = (isoCode2?: string, fallback?: string) =>
  fallback ||
  (isoCode2 ? `https://flagcdn.com/w80/${isoCode2.toLowerCase()}.png` : '');

export const toCountrySelectorItem = (
  country: B2CCountry,
  language = B2C_DEFAULT_LANGUAGE,
) => {
  const content = getContent(country, language);
  const isoCode2 = country.Codes?.IsoCode2 || '';
  const name = content?.Name || isoCode2;

  return {
    id: country.Id || isoCode2,
    name,
    nationality: content?.Nationality || name,
    residency: name,
    flag: flagUrl(isoCode2, country.Flag),
    code: isoCode2,
    currency: country.Currency?.Code || '',
    continent: country.ContinentCode || '',
    popularCities: [],
    acronyms: content?.Acronyms || [],
  };
};

export const getCountrySelectorItems = async (
  language = B2C_DEFAULT_LANGUAGE,
) => {
  const response = await getCountries(language);
  return (response.Response || []).map(country =>
    toCountrySelectorItem(country, language),
  );
};

export const toVisaModeItem = (
  mode: B2CVisaMode,
  language = B2C_DEFAULT_LANGUAGE,
) => {
  const content = getContent(mode, language);
  return {
    code: mode.Code || '',
    name: content?.Name || mode.Code || '',
    description: content?.Description || '',
    url: mode.Icon || '',
    Code: mode.Code || '',
    Name: content?.Name || mode.Code || '',
    Description: content?.Description || '',
    Url: mode.Icon || '',
  };
};

export const getVisaModeItems = async (language = B2C_DEFAULT_LANGUAGE) => {
  const response = await getVisaModes(language);
  return (response.Response || []).map(mode => toVisaModeItem(mode, language));
};

export const toVisaSteps = (data?: B2CVisaStepsData | PdpSteps) => ({
  countryName: data?.CountryName || '',
  steps:
    data?.Steps?.map(step => ({
      order: step.Step || 0,
      title: step.Title || '',
      description: step.Description || '',
      durationLabel: 'DurationLabel' in step ? step.DurationLabel || '' : '',
    })) || [],
});

export const toDocumentItems = (data?: B2CDocumentsData | PdpDocuments) =>
  data?.Documents?.map(doc => ({
    id: doc.Code || doc.Name || '',
    name: doc.Name || '',
    desc:
      doc.Description ||
      (Array.isArray(doc.Notes) ? doc.Notes.join('\n') : doc.Notes) ||
      '',
    icon: doc.Icon ? { uri: doc.Icon } : undefined,
  })) || [];

export const toHeaderDataFromPdp = (
  header?: PdpHeader,
  fallback?: {
    code?: string;
    name?: string;
    flag?: string;
    currency?: string;
  } | null,
) => {
  const imageUri = resolveB2CImageUri(undefined, header?.Images) || fallback?.flag;

  return {
    IsoCode2: header?.IsoCode2 || fallback?.code,
    Name: header?.Name || fallback?.name,
    Images: imageUri
      ? [{ Filename: imageUri, Url: imageUri, ImageUrl: imageUri }]
      : undefined,
    GetVisaDays: header?.GetVisaDays,
    Unit: header?.ProcessingLabel,
    VisaProcessed: header?.VisaProcessed,
    Label: header?.Label || header?.ProcessingLabel,
    Description: header?.Description,
    StartingPrice: header?.StartingPrice,
    CurrencyCode: header?.CurrencyCode || fallback?.currency,
    appliedBefore: header?.AppliedBefore,
    estimatedDelivery: header?.EstimatedDelivery,
  };
};

export const toHeaderData = (details?: B2CCountryDetails) => ({
  IsoCode2: details?.IsoCode2,
  Name: details?.Name,
  Images: details?.Images,
  GetVisaDays: details?.GetVisaDays,
  Unit: details?.Unit,
  VisaProcessed: details?.VisaProcessed,
  Label: details?.Label,
  Description: details?.Description,
  StartingPrice: details?.StartingPrice,
  VisaMode: details?.VisaMode,
  appliedBefore: details?.AppliedBefore,
  estimatedDelivery: details?.EstimatedDelivery,
  EntityIds: details?.EntityIds,
  Country: details?.Country,
});

const getSkuDate = (days = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

const getSkuCommercials = (
  sku: B2CVisaSku,
  details?: B2CSkuDetailsData,
  fallbackPrice?: number,
) => {
  const pricing = details?.Pricing?.ChannelPricing?.find(
    item => item.SkuId === sku.Id || item.SkuId === sku.Code,
  );
  const inventory = details?.Pricing?.Inventory?.find(
    item => item.SkuId === sku.Id || item.SkuId === sku.Code,
  );
  const processingDays =
    inventory?.ProcessingDays?.Max ||
    inventory?.ProcessingDays?.Min ||
    inventory?.MinLeadDays ||
    0;
  const amount =
    pricing?.AdjustedTotalAmount ??
    pricing?.SellingPrice?.TotalAmount ??
    fallbackPrice ??
    0;

  return {
    amount,
    hasPrice: amount > 0,
    currencyCode: pricing?.SellingPrice?.CurrencyCode || 'INR',
    processingDays,
    deliveryDate: getSkuDate(processingDays),
  };
};

const formatAmount = (amount: number, currencyCode = 'INR') => {
  if (amount <= 0) return 'Price unavailable';
  if (currencyCode === 'INR') return `₹${amount}`;
  return `${currencyCode} ${amount}`;
};

export const toModalSku = (
  sku: B2CVisaSku,
  details?: B2CSkuDetailsData,
  fallbackPrice?: number,
) => {
  const commercials = getSkuCommercials(sku, details, fallbackPrice);
  return {
    entityId: B2C_ENTITY_ID,
    skuId: sku.Id || '',
    code: sku.Code || '',
    isoCode2: sku.IsoCode2 || '',
    purposeCode: sku.Purpose || '',
    stayDuration: sku.StayDuration || '',
    validity: sku.Validity || '',
    entryType: sku.EntryType || '',
    mode: sku.VisaMode || '',
    skuPricing: commercials.amount,
    hasPrice: commercials.hasPrice,
    status: sku.Status || 'ACTIVE',
    deliveryDate: commercials.deliveryDate,
    stayWindow: sku.StayWindow || '',
    isPrimary: sku.IsPrimary || false,
  };
};

export const toVisaInfoFromSku = (
  sku: B2CVisaSku,
  t: (key: string) => string,
  details?: B2CSkuDetailsData,
  fallbackPrice?: number,
) => {
  const commercials = getSkuCommercials(sku, details, fallbackPrice);
  return {
    price: formatAmount(commercials.amount, commercials.currencyCode),
    visaType: `${sku.Purpose || ''} • ${sku.StayDuration || ''} • ${
      sku.EntryType || ''
    }`,
    getDate: `${t('get_date')} ${new Date(commercials.deliveryDate).toLocaleDateString(
      'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' },
    )}`,
    validity: sku.Validity || '',
    stayValidity: sku.StayWindow || '',
    isPrimary: sku.IsPrimary || false,
    purposeCode: sku.Purpose || '',
    skuCode: sku.Code || '',
  };
};

export const selectPdpOption = (pdp?: PdpAggregateResponse | null) => {
  const options = pdp?.VisaGroups?.flatMap(group => group.Options || []) || [];
  return (
    options.find(option => option.SkuCode === pdp?.SelectedOptionCode) ||
    options.find(option => option.IsPrimary) ||
    options[0]
  );
};

export const toVisaInfoFromPdpOption = (
  option: PdpVisaOption,
  t: (key: string) => string,
) => {
  const processingDays =
    option.GetVisaDays ||
    option.ProcessingMaxDays ||
    option.ProcessingMinDays ||
    0;
  const deliveryDate = getSkuDate(processingDays);
  const purpose = option.PurposeLabel || option.PurposeCode || '';
  const stayDuration = option.StayDurationLabel || option.StayDurationCode || '';
  const entryType = option.EntryTypeLabel || option.EntryTypeCode || '';

  return {
    price: formatAmount(option.Price || 0, option.CurrencyCode || 'INR'),
    visaType: [purpose, stayDuration, entryType].filter(Boolean).join(' • '),
    getDate: `${t('get_date')} ${new Date(deliveryDate).toLocaleDateString(
      'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' },
    )}`,
    validity: option.ValidityLabel || option.ValidityCode || '',
    stayValidity: option.StayWindowLabel || option.StayWindowCode || '',
    isPrimary: option.IsPrimary || false,
    purposeCode: option.PurposeCode || purpose,
    skuCode: option.SkuCode || '',
  };
};

export const getVisaSkusForDestination = async (
  isoCode2: string,
  nationality?: string,
  residency?: string,
) => {
  const response = await getVisaList({
    IsoCode2: isoCode2,
    Nationality: nationality,
    Residency: residency,
  });
  return response.Response || [];
};

export const unwrapSkuDetails = (response: SkuDetailsResponse): B2CSkuDetailsData =>
  response.Response || {};
