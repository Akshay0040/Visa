import axios, { AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getB2CConfig } from './b2cConfig';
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
  DestinationSummary,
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
import {
  buildVisaAttributeLine,
  formatEntryTypeLabel,
  formatStayDurationLabel,
  formatStayWindowLabel,
  formatValidityBadge,
  formatValidityValue,
  formatVisaModeLabel,
  formatPurposeLabel,
} from '../utils/pdpDisplay';

type B2CImageLike = {
  Filename?: string;
  FileName?: string;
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

const currentConfig = () => getB2CConfig();

const requireConfig = () => {
  const config = currentConfig();
  if (!config.baseUrl || !config.clientId || !config.clientSecret) {
    throw new Error(
      'B2C API is not configured. Set B2C_BASE_URL, B2C_CLIENT_ID, and B2C_CLIENT_SECRET.',
    );
  }
  return config;
};

const endpointUrl = (endpoint: string) => {
  const config = requireConfig();
  return `${config.baseUrl}${endpoint.replace(/^\/+/, '')}`;
};

const normalizeLanguage = (language?: string) => {
  const defaultLanguage = currentConfig().language;
  return language && /^[a-z]{2}-[A-Z]{2}$/.test(language)
    ? language
    : defaultLanguage;
};

const isAbsoluteUrl = (value: string) => /^https?:\/\//i.test(value);

const isLocalWebAssetBaseUrl = (assetBaseUrl?: string) => {
  if (!assetBaseUrl) return false;
  return /^https?:\/\/(10\.0\.2\.2|127\.0\.0\.1|localhost)(:3000)?\//i.test(
    assetBaseUrl,
  );
};

const buildAssetUrl = (key: string) => {
  const assetBaseUrl = currentConfig().assetBaseUrl;
  if (!assetBaseUrl) return '';
  const normalizedKey = key.replace(/^\/+/, '');
  if (
    !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(normalizedKey) ||
    normalizedKey.includes('..') ||
    normalizedKey.includes('\\')
  ) {
    return '';
  }
  return `${assetBaseUrl}${normalizedKey}`;
};

const uniqueStrings = (values: string[]) =>
  values.filter((value, index) => value && values.indexOf(value) === index);

export const resolveB2CImageUris = (
  image?: string | null,
  images?: B2CImageLike[] | null,
  isoCode2?: string | null,
) => {
  const candidate =
    image?.trim() ||
    images?.find(
      item =>
        item.Url?.trim() ||
        item.ImageUrl?.trim() ||
        item.FileName?.trim() ||
        item.Filename?.trim(),
    );

  const raw =
    typeof candidate === 'string'
      ? candidate
      : candidate?.Url?.trim() ||
        candidate?.ImageUrl?.trim() ||
        candidate?.FileName?.trim() ||
        candidate?.Filename?.trim() ||
        '';

  const localCountryImageFromIso = () => {
    const code = isoCode2?.trim().toUpperCase();
    if (!code || !/^[A-Z]{2}$/.test(code)) return '';
    return buildAssetUrl(`images/countries/${code}.webp`);
  };

  const placeholder = buildAssetUrl('images/destination-placeholder.jpg');
  const localCountryImage = localCountryImageFromIso();
  const rawCandidates: string[] = [];

  if (raw) {
    if (isAbsoluteUrl(raw)) {
      rawCandidates.push(raw);
    } else if (raw.startsWith('/')) {
      rawCandidates.push(buildAssetUrl(raw));
    } else if (!isLocalWebAssetBaseUrl(currentConfig().assetBaseUrl)) {
      rawCandidates.push(buildAssetUrl(raw));
    }
  }

  return uniqueStrings([
    ...rawCandidates,
    localCountryImage,
    placeholder,
  ]);
};

export const resolveB2CImageUri = (
  image?: string | null,
  images?: B2CImageLike[] | null,
  isoCode2?: string | null,
) => resolveB2CImageUris(image, images, isoCode2)[0] || '';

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
  const config = requireConfig();
  const response = await axios.post<ApiBaseResponse<B2CToken>>(
    endpointUrl('/v1/auth/token'),
    {
      ClientId: config.clientId,
      ClientSecret: config.clientSecret,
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

const commercialRequestFields = () => {
  const config = currentConfig();
  return {
    ...(config.entityId ? { EntityId: config.entityId } : {}),
    ...(!config.domain && config.channelId ? { ChannelId: config.channelId } : {}),
  };
};

const commercialQueryParams = (
  entityId?: string,
  channelId?: string,
) => {
  const config = currentConfig();
  const resolvedEntityId = entityId || config.entityId;
  const resolvedChannelId = channelId || config.channelId;
  return [
    resolvedEntityId ? `entityId=${encodeURIComponent(resolvedEntityId)}` : '',
    config.domain
      ? `domain=${encodeURIComponent(config.domain)}`
      : resolvedChannelId
        ? `channelId=${encodeURIComponent(resolvedChannelId)}`
        : '',
  ];
};

const request = async <T>(
  endpoint: string,
  method: B2CMethod = 'GET',
  payload?: unknown,
  hasRetried = false,
): Promise<T> => {
  const token = await getValidToken();
  const b2cConfig = currentConfig();

  const requestConfig: AxiosRequestConfig = {
    url: endpointUrl(endpoint),
    method,
    data: method !== 'GET' && method !== 'DELETE' ? payload : undefined,
    params: method === 'GET' ? payload : undefined,
    headers: {
      Authorization: `Bearer ${token.accessToken}`,
      'Content-Type': 'application/json',
      ...(b2cConfig.entityId ? { 'X-Entity-Id': b2cConfig.entityId } : {}),
      ...(b2cConfig.domain ? { 'X-B2C-Domain': b2cConfig.domain } : {}),
    },
    timeout: 10000,
  };

  try {
    const response = await axios.request<T>(requestConfig);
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

export const clearB2CTokenStorage = async () => {
  refreshPromise = null;
  await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
};

const languageParam = (language?: string) =>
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
  language?: string,
  entityId?: string,
  channelId?: string,
): Promise<HomepageAggregateResponse> => {
  const b2cConfig = currentConfig();
  const resolvedEntityId = entityId || b2cConfig.entityId;
  const resolvedChannelId = channelId || b2cConfig.channelId;
  const params = [
    nationality ? `nat=${encodeURIComponent(nationality)}` : '',
    residency ? `res=${encodeURIComponent(residency)}` : '',
    `language=${encodeURIComponent(normalizeLanguage(language))}`,
    resolvedEntityId ? `entityId=${encodeURIComponent(resolvedEntityId)}` : '',
    b2cConfig.domain
      ? `domain=${encodeURIComponent(b2cConfig.domain)}`
      : resolvedChannelId
        ? `channelId=${encodeURIComponent(resolvedChannelId)}`
        : '',
  ]
    .filter(Boolean)
    .join('&');

  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.log('[B2C homepage] request context', {
      nationality,
      residency,
      language: normalizeLanguage(language),
      entityId: resolvedEntityId,
      domain: b2cConfig.domain,
      channelId: b2cConfig.domain ? undefined : resolvedChannelId,
    });
  }

  const response = await request<HomepageResponse>(`/v1/homepage?${params}`);
  return response.Response;
};

export const getCountries = (language?: string) =>
  request<CountryListResponse>(`/v1/master/country?${languageParam(language)}`);

export const searchCountries = (
  searchTerm: string,
  limit = 10,
  language?: string,
) =>
  request<CountryListResponse>(
    `/v1/master/country/search?search=${encodeURIComponent(
      searchTerm,
    )}&limit=${limit}&${languageParam(language)}`,
  );

export const getVisaModes = (language?: string) =>
  request<VisaModesResponse>(`/v1/master/visamodes?${languageParam(language)}`);

export const getVisaPurposes = (language?: string) =>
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
  language,
  entityId,
  channelId,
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

const normalizeProcessingUnit = (
  unit?: string,
  count?: number,
  range = false,
) => {
  const normalized = unit?.trim().toLowerCase();
  const singular = normalized?.startsWith('hour') ? 'hour' : 'day';
  return range || count !== 1 ? `${singular}s` : singular;
};

const formatDestinationProcessingDays = (
  minDays?: number,
  maxDays?: number,
) => {
  if (typeof maxDays !== 'number' || !Number.isFinite(maxDays) || maxDays <= 0) {
    return '';
  }

  const hasRange =
    typeof minDays === 'number' &&
    Number.isFinite(minDays) &&
    minDays > 0 &&
    minDays !== maxDays;

  if (hasRange) return `${minDays}-${maxDays} days`;
  return `In ${maxDays} ${normalizeProcessingUnit('days', maxDays)}`;
};

const formatDestinationProcessingValue = (
  value?: string | number,
  unit?: string,
) => {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const rangeMatch = raw.match(/^(\d+)\s*-\s*(\d+)$/);
  if (rangeMatch) {
    return `${rangeMatch[1]}-${rangeMatch[2]} ${normalizeProcessingUnit(
      unit,
      Number(rangeMatch[2]),
      true,
    )}`;
  }

  const numericValue = Number(raw);
  if (Number.isFinite(numericValue) && numericValue > 0) {
    return `In ${raw} ${normalizeProcessingUnit(unit, numericValue)}`;
  }

  return raw;
};

export const formatDestinationProcessingLabel = (
  destination: Pick<
    DestinationSummary,
    'Time' | 'Unit' | 'GetVisaDays' | 'Skus'
  >,
) => {
  const timeLabel = formatDestinationProcessingValue(
    destination.Time,
    destination.Unit,
  );
  if (timeLabel) return timeLabel;

  const daysLabel = formatDestinationProcessingDays(
    undefined,
    destination.GetVisaDays,
  );
  if (daysLabel) return daysLabel;

  const primarySku = destination.Skus?.find(sku => sku.IsPrimary) || destination.Skus?.[0];
  if (primarySku?.ProcessingLabel?.trim()) {
    return primarySku.ProcessingLabel.trim();
  }

  return '';
};

const getContent = <T>(
  item: { Contents?: Record<string, T | undefined> },
  language?: string,
) => {
  const resolvedLanguage = normalizeLanguage(language);
  return (
    item.Contents?.[resolvedLanguage] ||
    item.Contents?.[currentConfig().language] ||
    item.Contents?.['en-US'] ||
    Object.values(item.Contents || {})[0]
  );
};

const flagUrl = (isoCode2?: string, fallback?: string) =>
  fallback ||
  (isoCode2 ? `https://flagcdn.com/w80/${isoCode2.toLowerCase()}.png` : '');

export const toCountrySelectorItem = (
  country: B2CCountry,
  language?: string,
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

export const toCountrySelectorItems = (
  countries: B2CCountry[] = [],
  language?: string,
) => countries.map(country => toCountrySelectorItem(country, language));

export const getCountrySelectorItems = async (language?: string) => {
  const response = await getCountries(language);
  return toCountrySelectorItems(response.Response || [], language);
};

export const toVisaModeItem = (
  mode: B2CVisaMode,
  language?: string,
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

export const getVisaModeItems = async (language?: string) => {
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
    icon: doc.Icon
      ? {
          uri: isAbsoluteUrl(doc.Icon)
            ? doc.Icon
            : buildAssetUrl(doc.Icon) || doc.Icon,
        }
      : undefined,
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
  const imageUri =
    resolveB2CImageUri(undefined, header?.Images, header?.IsoCode2 || fallback?.code) ||
    fallback?.flag;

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
    item =>
      item.Status !== 'INACTIVE' &&
      (item.SkuId === sku.Id || item.SkuId === sku.Code),
  );
  const inventory = details?.Pricing?.Inventory?.find(
    item =>
      item.Status !== 'INACTIVE' &&
      (item.SkuId === sku.Id || item.SkuId === sku.Code),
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
    entityId: currentConfig().entityId,
    skuId: sku.Id || '',
    code: sku.Code || '',
    isoCode2: sku.IsoCode2 || '',
    purposeCode: sku.Purpose || '',
    stayDuration: sku.StayDuration || '',
    validity: sku.Validity || '',
    entryType: sku.EntryType || '',
    mode: sku.VisaMode || '',
    skuPricing: commercials.amount,
    currencyCode: commercials.currencyCode,
    hasPrice: commercials.hasPrice,
    status: sku.Status || 'ACTIVE',
    deliveryDate: commercials.deliveryDate,
    stayWindow: sku.StayWindow || '',
    isPrimary: sku.IsPrimary || false,
    inclusions: sku.Inclusions || [],
    exclusions: sku.Exclusions || [],
  };
};

// Single-source-of-truth mapper for the VisaSelectionModal: builds the same
// modal SKU shape directly from a PDP aggregate option (the data the PDP screen
// already fetched), so the modal does not need a second /v1/visa/sku/details
// call. The PDP aggregate is adult-only and is a complete superset of the
// adult SKU catalog, which mirrors how the web PDP derives every selector from
// PdpView.options.
export const toModalSkuFromPdpOption = (
  option: PdpVisaOption,
  isoCode2: string,
) => {
  const processingDays =
    option.GetVisaDays ||
    option.ProcessingMaxDays ||
    option.ProcessingMinDays ||
    0;
  const amount = option.Price || 0;
  return {
    entityId: currentConfig().entityId,
    skuId: option.SkuId || '',
    code: option.SkuCode || '',
    isoCode2: isoCode2 || '',
    purposeCode: option.PurposeCode || '',
    stayDuration: option.StayDurationCode || '',
    validity: option.ValidityCode || '',
    entryType: option.EntryTypeCode || '',
    mode: option.VisaModeCode || '',
    modeLabel: option.VisaModeLabel,
    purposeLabel: option.PurposeLabel,
    stayDurationLabel: option.StayDurationLabel,
    validityLabel: option.ValidityLabel,
    entryTypeLabel: option.EntryTypeLabel,
    stayWindowLabel: option.StayWindowLabel,
    processingName: option.ProcessingName,
    processingLabel: option.ProcessingLabel,
    processingDays,
    skuPricing: amount,
    currencyCode: option.CurrencyCode || 'INR',
    hasPrice: amount > 0,
    status: 'ACTIVE',
    deliveryDate: getSkuDate(processingDays),
    stayWindow: option.StayWindowCode || '',
    isPrimary: option.IsPrimary || false,
    inclusions: option.Inclusions || [],
    exclusions: option.Exclusions || [],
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
    visaType: [
      formatPurposeLabel(undefined, sku.Purpose),
      formatVisaModeLabel(undefined, sku.VisaMode),
      formatStayDurationLabel(undefined, sku.StayDuration),
      formatEntryTypeLabel(undefined, sku.EntryType),
    ].filter(Boolean).join(' • '),
    getDate: `${t('get_date')} ${new Date(commercials.deliveryDate).toLocaleDateString(
      'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' },
    )}`,
    validity: formatValidityBadge(undefined, sku.Validity),
    validityValue: formatValidityValue(undefined, sku.Validity),
    stayValidity: formatStayWindowLabel(undefined, sku.StayWindow),
    isPrimary: sku.IsPrimary || false,
    purposeCode: sku.Purpose || '',
    skuCode: sku.Code || '',
    mode: sku.VisaMode || '',
    modeLabel: formatVisaModeLabel(undefined, sku.VisaMode),
    inclusions: sku.Inclusions || [],
    exclusions: sku.Exclusions || [],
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
  const validityValue = formatValidityValue(
    option.ValidityLabel,
    option.ValidityCode,
  );

  return {
    price: formatAmount(option.Price || 0, option.CurrencyCode || 'INR'),
    visaType: buildVisaAttributeLine(option),
    getDate: `${t('get_date')} ${new Date(deliveryDate).toLocaleDateString(
      'en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' },
    )}`,
    validity: validityValue ? `Validity: ${validityValue}` : '',
    validityValue,
    stayValidity: formatStayWindowLabel(
      option.StayWindowLabel,
      option.StayWindowCode,
    ),
    isPrimary: option.IsPrimary || false,
    purposeCode: option.PurposeCode || option.PurposeLabel || '',
    skuId: option.SkuId || '',
    skuCode: option.SkuCode || '',
    mode: option.VisaModeCode || option.VisaModeLabel || '',
    modeLabel: formatVisaModeLabel(option.VisaModeLabel, option.VisaModeCode),
    processingCode: option.ProcessingCode || '',
    processingLabel: option.ProcessingLabel || '',
    inclusions: option.Inclusions || [],
    exclusions: option.Exclusions || [],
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
