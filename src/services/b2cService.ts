import axios, { AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  B2C_BASE_URL,
  B2C_CHANNEL_ID,
  B2C_CLIENT_ID,
  B2C_CLIENT_SECRET,
  B2C_DEFAULT_LANGUAGE,
  B2C_ENTITY_ID,
} from './b2cConfig';
import type {
  ApiBaseResponse,
  B2CCountry,
  B2CCountryDetails,
  B2CDestinationCard,
  B2CDocumentsData,
  B2CSkuDetailsData,
  B2CTopDestination,
  B2CVisaMode,
  B2CVisaSku,
  B2CVisaStepsData,
  B2CToken,
  CountryDetailsResponse,
  CountryListResponse,
  DestinationGridResponse,
  DestinationsByVisaModeResponse,
  DocumentsResponse,
  SkuDetailsResponse,
  TopDestinationsResponse,
  VisaDetailsRequest,
  VisaListRequest,
  VisaListResponse,
  VisaModesResponse,
  VisaPurposeResponse,
  VisaStepsResponse,
} from './b2cTypes';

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
  `language=${encodeURIComponent(language)}`;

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

export const getTopDestinations = (language = B2C_DEFAULT_LANGUAGE) =>
  request<TopDestinationsResponse>(
    `/v1/home/topdestination?${languageParam(language)}`,
  );

export const getDestinationGrid = ({
  continent,
  isoCode2,
  entityId,
  language = B2C_DEFAULT_LANGUAGE,
}: {
  continent?: string;
  isoCode2?: string;
  entityId?: string;
  language?: string;
}) => {
  const params = [
    continent ? `continent=${encodeURIComponent(continent)}` : '',
    isoCode2 ? `isoCode2=${encodeURIComponent(isoCode2.toUpperCase())}` : '',
    entityId ? `entityId=${encodeURIComponent(entityId)}` : '',
    `language=${encodeURIComponent(language)}`,
  ]
    .filter(Boolean)
    .join('&');

  return request<DestinationGridResponse>(
    `/v1/visa/countries/destinations?${params}`,
  );
};

export const getDestinationsByVisaMode = (
  visaMode: string,
  language = B2C_DEFAULT_LANGUAGE,
) =>
  request<DestinationsByVisaModeResponse>(
    `/v1/visa/sku/selectbymode?visaMode=${encodeURIComponent(
      visaMode.toUpperCase(),
    )}&${languageParam(language)}`,
  );

export const getCountryDetails = (
  isoCode2: string,
  language = B2C_DEFAULT_LANGUAGE,
  entityId?: string,
) => {
  const entityQuery = entityId ? `&entityId=${encodeURIComponent(entityId)}` : '';
  return request<CountryDetailsResponse>(
    `/v1/visa/country/details?isoCode2=${encodeURIComponent(
      isoCode2,
    )}&${languageParam(language)}${entityQuery}`,
  );
};

export const getDocuments = (
  isoCode2: string,
  language = B2C_DEFAULT_LANGUAGE,
) =>
  request<DocumentsResponse>(
    `/v1/visa/documents?isoCode2=${encodeURIComponent(
      isoCode2,
    )}&${languageParam(language)}`,
  );

export const getVisaSteps = (
  isoCode2: string,
  language = B2C_DEFAULT_LANGUAGE,
) =>
  request<VisaStepsResponse>(
    `/v1/visa/steps?isoCode2=${encodeURIComponent(
      isoCode2,
    )}&${languageParam(language)}`,
  );

export const getVisaList = (requestBody: VisaListRequest) =>
  request<VisaListResponse>('/v1/visa/list', 'POST', {
    Context: buildRequestContext(),
    Request: {
      EntityId: B2C_ENTITY_ID,
      ChannelId: B2C_CHANNEL_ID,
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
      EntityId: B2C_ENTITY_ID,
      ChannelId: B2C_CHANNEL_ID,
      ...requestBody,
      IsoCode2: requestBody.IsoCode2?.toUpperCase(),
      Nationality: requestBody.Nationality?.toUpperCase() || '',
      Residency: requestBody.Residency?.toUpperCase() || '',
    },
  });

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

export const toDestinationItem = (destination: B2CTopDestination) => ({
  id: destination.IsoCode2 || '',
  code: destination.IsoCode2 || '',
  name: destination.Name || '',
  country: destination.Name || '',
  continent: destination.ContinentCode || '',
  currency: '',
  image: destination.Images?.[0]?.Filename || '',
  images: destination.Images?.map(image => ({ filename: image.Filename })) || [],
  visaMode: destination.VisaMode || '',
  visaType: destination.VisaType || destination.VisaMode || undefined,
  startingPrice: destination.StartingPrice,
  price: destination.StartingPrice || 0,
  getVisaDays: destination.GetVisaDays,
  duration: `${destination.GetVisaDays || ''} ${(
    destination.Unit || 'days'
  ).toLowerCase()}`.trim(),
});

export const toLegacyDestinationCard = (destination: B2CDestinationCard) => ({
  id: destination.IsoCode2 || destination.Id || '',
  isoCode2: destination.IsoCode2 || destination.Id || '',
  code: destination.IsoCode2 || destination.Id || '',
  countryName: destination.CountryName || destination.Name || '',
  name: destination.Name || destination.CountryName || '',
  continent: destination.ContinentCode || destination.Continent || '',
  image:
    destination.Image ||
    destination.Images?.[0]?.Filename ||
    '',
  images:
    destination.Images?.map(image => ({ filename: image.Filename || '' })) ||
    [],
  startingPrice: destination.StartingPrice || destination.Price || 0,
  price: destination.Price || destination.StartingPrice || 0,
  getVisaDays: destination.GetVisaDays || 0,
  time: destination.Time || `${destination.GetVisaDays || ''}`.trim(),
  visaMode: destination.VisaMode || '',
  visaType: destination.VisaType || destination.VisaMode || '',
});

export const getDestinationGridItems = async (args: {
  continent?: string;
  isoCode2?: string;
  entityId?: string;
  language?: string;
}) => {
  const response = await getDestinationGrid(args);
  return (response.Response || []).map(toLegacyDestinationCard);
};

export const getDestinationItemsByVisaMode = async (
  visaMode: string,
  language = B2C_DEFAULT_LANGUAGE,
) => {
  const response = await getDestinationsByVisaMode(visaMode, language);
  return (response.Response || []).map(toLegacyDestinationCard);
};

export const getTopDestinationItems = async (
  language = B2C_DEFAULT_LANGUAGE,
) => {
  const response = await getTopDestinations(language);
  return (response.Response?.Destinations || []).map(toDestinationItem);
};

export const toVisaSteps = (data?: B2CVisaStepsData) => ({
  countryName: data?.CountryName || '',
  steps:
    data?.Steps?.map(step => ({
      order: step.Step || 0,
      title: step.Title || '',
      description: step.Description || '',
    })) || [],
});

export const toDocumentItems = (data?: B2CDocumentsData) =>
  data?.Documents?.map(doc => ({
    id: doc.Code || doc.Name || '',
    name: doc.Name || '',
    desc: doc.Description || doc.Notes?.join('\n') || '',
    icon: doc.Icon ? { uri: doc.Icon } : undefined,
  })) || [];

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
  const amount = pricing?.SellingPrice?.TotalAmount || fallbackPrice || 0;

  return {
    amount,
    hasPrice: amount > 0,
    currencyCode: pricing?.SellingPrice?.CurrencyCode || 'INR',
    processingDays,
    deliveryDate: getSkuDate(processingDays),
  };
};

const formatAmount = (amount: number) =>
  amount > 0 ? `₹${amount}` : 'Price unavailable';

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
    price: formatAmount(commercials.amount),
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
