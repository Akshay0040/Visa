import { getUserData } from './onBoardStorage';
import { whiteLabelConfig } from '../config/whiteLabel/whiteLabel';
import { getB2CConfig } from '../services/b2cConfig';

const whiteLabelRuntimeConfig = whiteLabelConfig as typeof whiteLabelConfig & {
  marketDomain?: string;
};

type CountryRouteData = {
  [key: string]: unknown;
  nationality?: string;
  nationalityCode?: string;
  residency?: string;
  residencyCode?: string;
};

export type TravellerContextSource = 'profile' | 'storage' | 'market' | 'default';

export type TravellerContext = {
  nationalityCode?: string;
  nationalityName?: string;
  residencyCode?: string;
  residencyName?: string;
  source: TravellerContextSource;
};

type TravellerContextInput = {
  nationalityCode?: unknown;
  nationalityName?: unknown;
  residencyCode?: unknown;
  residencyName?: unknown;
};

type ResolveTravellerContextOptions = {
  profileContext?: TravellerContextInput | null;
  storageContext?: TravellerContextInput | null;
  marketContext?: TravellerContextInput | null;
  defaultContext?: TravellerContextInput | null;
};

type MarketTravellerContextOptions = {
  enableIndiaNationalityDefault?: boolean;
};

type StoredTravellerData = Awaited<ReturnType<typeof getUserData>>;

const MARKET_TRAVELLER_CONTEXTS: Record<
  string,
  TravellerContextInput & { guardedNationalityCode?: string; guardedNationalityName?: string }
> = {
  'musafir.com': {
    residencyCode: 'AE',
    residencyName: 'United Arab Emirates',
  },
  'in.musafir.com': {
    residencyCode: 'IN',
    residencyName: 'India',
    guardedNationalityCode: 'IN',
    guardedNationalityName: 'Indian',
  },
  'qa.musafir.com': {
    residencyCode: 'QA',
    residencyName: 'Qatar',
  },
  'sa.musafir.com': {
    residencyCode: 'SA',
    residencyName: 'Saudi Arabia',
  },
};

export const normalizeIsoCode2 = (value?: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return /^[A-Za-z]{2}$/.test(trimmed) ? trimmed.toUpperCase() : undefined;
};

const firstString = (...values: unknown[]): string | undefined =>
  values.find(
    value => typeof value === 'string' && value.trim().length > 0,
  ) as string | undefined;

const truthyString = (value?: unknown): boolean =>
  typeof value === 'string' &&
  ['1', 'true', 'yes'].includes(value.trim().toLowerCase());

const normalizeName = (value?: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

export const normalizeMarketDomain = (value?: unknown): string | undefined => {
  const raw = firstString(value);
  if (!raw) return undefined;

  const domain = raw
    .trim()
    .replace(/^[a-z][a-z\d+\-.]*:\/\//i, '')
    .split('@')
    .pop()
    ?.split(/[/?#]/)[0]
    .split(':')[0]
    .toLowerCase();

  return domain?.startsWith('www.') ? domain.slice(4) : domain || undefined;
};

export const resolveMarketTravellerContext = (
  domainOrUrl?: unknown,
  { enableIndiaNationalityDefault = false }: MarketTravellerContextOptions = {},
): Omit<TravellerContext, 'source'> | null => {
  const domain = normalizeMarketDomain(domainOrUrl);
  if (!domain) return null;

  const marketContext = MARKET_TRAVELLER_CONTEXTS[domain];
  if (!marketContext) return null;

  const resolvedContext: TravellerContextInput = {
    nationalityCode:
      enableIndiaNationalityDefault && domain === 'in.musafir.com'
        ? marketContext.guardedNationalityCode
        : undefined,
    nationalityName:
      enableIndiaNationalityDefault && domain === 'in.musafir.com'
        ? marketContext.guardedNationalityName
        : undefined,
    residencyCode: marketContext.residencyCode,
    residencyName: marketContext.residencyName,
  };

  return normalizeTravellerContext(resolvedContext);
};

const runtimeMarketConfig = () => {
  const globalConfig = (globalThis as unknown as {
    __B2C_CONFIG__?: Record<string, unknown>;
    __B2C_APP_CONFIG__?: Record<string, unknown>;
    process?: { env?: Record<string, unknown> };
  });

  return {
    domain: firstString(
      globalConfig.__B2C_CONFIG__?.B2C_MARKET_DOMAIN,
      globalConfig.__B2C_CONFIG__?.MARKET_DOMAIN,
      globalConfig.__B2C_CONFIG__?.marketDomain,
      globalConfig.process?.env?.B2C_MARKET_DOMAIN,
      globalConfig.process?.env?.MARKET_DOMAIN,
      globalConfig.process?.env?.marketDomain,
      globalConfig.__B2C_APP_CONFIG__?.B2C_MARKET_DOMAIN,
      globalConfig.__B2C_APP_CONFIG__?.MARKET_DOMAIN,
      globalConfig.__B2C_APP_CONFIG__?.marketDomain,
    ),
    enableIndiaNationalityDefault:
      truthyString(globalConfig.__B2C_CONFIG__?.B2C_ENABLE_IN_NATIONALITY_DEFAULT) ||
      truthyString(globalConfig.process?.env?.B2C_ENABLE_IN_NATIONALITY_DEFAULT) ||
      truthyString(
        globalConfig.__B2C_APP_CONFIG__?.B2C_ENABLE_IN_NATIONALITY_DEFAULT,
      ) ||
      whiteLabelConfig.features.enableIndiaNationalityMarketDefault === true,
  };
};

export const resolveConfiguredMarketTravellerContext = () => {
  const runtime = runtimeMarketConfig();
  return resolveMarketTravellerContext(
    firstString(runtime.domain, whiteLabelRuntimeConfig.marketDomain),
    {
      enableIndiaNationalityDefault: runtime.enableIndiaNationalityDefault,
    },
  );
};

const normalizeTravellerContext = (
  input?: TravellerContextInput | null,
): Omit<TravellerContext, 'source'> => ({
  nationalityCode: normalizeIsoCode2(input?.nationalityCode),
  nationalityName: normalizeName(input?.nationalityName),
  residencyCode: normalizeIsoCode2(input?.residencyCode),
  residencyName: normalizeName(input?.residencyName),
});

export const resolveTravellerContext = ({
  profileContext,
  storageContext,
  marketContext,
  defaultContext,
}: ResolveTravellerContextOptions = {}): TravellerContext => {
  const candidates: Array<{
    source: TravellerContextSource;
    context: Omit<TravellerContext, 'source'>;
  }> = [
    { source: 'profile', context: normalizeTravellerContext(profileContext) },
    { source: 'storage', context: normalizeTravellerContext(storageContext) },
    { source: 'market', context: normalizeTravellerContext(marketContext) },
    { source: 'default', context: normalizeTravellerContext(defaultContext) },
  ];

  // Resolve nationality and residency independently. A higher-priority source
  // that only knows one dimension (e.g. a market that sets residency but not
  // nationality) or only carries display names without ISO codes (the country
  // route params) must not suppress a lower-priority source that supplies the
  // missing code. The CODE is what B2C reads filter on, so prefer the
  // highest-priority candidate that has a code; keep that candidate's name and
  // fall back to the highest-priority name when the code-bearing candidate has
  // none (so [Nationality]/[Residence] FAQ tokens still interpolate).
  const pick = (
    codeKey: 'nationalityCode' | 'residencyCode',
    nameKey: 'nationalityName' | 'residencyName',
  ) => {
    const codeCandidate = candidates.find(c => c.context[codeKey]);
    const nameCandidate = candidates.find(c => c.context[nameKey]);
    const chosen = codeCandidate ?? nameCandidate;
    return {
      source: chosen?.source,
      code: codeCandidate?.context[codeKey],
      name: codeCandidate?.context[nameKey] ?? nameCandidate?.context[nameKey],
    };
  };

  const nationality = pick('nationalityCode', 'nationalityName');
  const residency = pick('residencyCode', 'residencyName');

  const source = nationality.source ?? residency.source;
  if (!source) {
    return { source: 'default' };
  }

  return {
    nationalityCode: nationality.code,
    nationalityName: nationality.name,
    residencyCode: residency.code,
    residencyName: residency.name,
    source,
  };
};

const storedDataToTravellerContextInput = (
  stored: StoredTravellerData,
): TravellerContextInput => ({
  nationalityCode: stored.nationality?.code,
  nationalityName: firstString(
    stored.nationality?.nationality,
    stored.nationality?.name,
  ),
  residencyCode: stored.residency?.code,
  residencyName: firstString(stored.residency?.residency, stored.residency?.name),
});

export const resolveStoredTravellerContext = async ({
  profileContext,
  marketContext = resolveConfiguredMarketTravellerContext(),
}: Omit<ResolveTravellerContextOptions, 'storageContext'> = {}) => {
  const stored = await getUserData();
  const b2cConfig = getB2CConfig();
  return resolveTravellerContext({
    profileContext,
    storageContext: storedDataToTravellerContextInput(stored),
    marketContext,
    defaultContext: {
      nationalityCode: b2cConfig.defaultNationality,
      residencyCode: b2cConfig.defaultResidency,
    },
  });
};

export const withStoredTravellerContext = async <T extends CountryRouteData>(
  destination: T,
): Promise<T & CountryRouteData> => {
  const travellerContext = await resolveStoredTravellerContext();
  const nationalityCode =
    normalizeIsoCode2(destination.nationalityCode) ||
    travellerContext.nationalityCode;
  const residencyCode =
    normalizeIsoCode2(destination.residencyCode) ||
    travellerContext.residencyCode;

  return {
    ...destination,
    nationality: destination.nationality || travellerContext.nationalityName,
    residency: destination.residency || travellerContext.residencyName,
    nationalityCode,
    residencyCode,
  };
};

const notificationTravellerName = (value?: string): string | undefined =>
  normalizeIsoCode2(value) ? undefined : value;

export const buildCountryFromNotificationData = (data: Record<string, any>) => {
  const selectedCountryCode =
    normalizeIsoCode2(
      firstString(
        data.countryCode,
        data.CountryCode,
        data.isoCode2,
        data.IsoCode2,
        data.ISOCode2,
        data.code,
        data.Code,
      ),
    ) || '';
  const selectedCountryName =
    firstString(data.countryName, data.CountryName, data.name, data.Name) ||
    selectedCountryCode;

  if (!selectedCountryName && !selectedCountryCode) {
    return null;
  }

  const nationalityValue = firstString(data.nationality, data.Nationality);
  const residencyValue = firstString(data.residency, data.Residency);
  const travellerContext = resolveTravellerContext({
    storageContext: {
      nationalityCode: firstString(
        data.nationalityCode,
        data.NationalityCode,
        data.nationalityIsoCode2,
        data.NationalityIsoCode2,
        data.NationalityISOCode2,
        nationalityValue,
      ),
      nationalityName: notificationTravellerName(nationalityValue),
      residencyCode: firstString(
        data.residencyCode,
        data.ResidencyCode,
        data.residencyIsoCode2,
        data.ResidencyIsoCode2,
        data.ResidencyISOCode2,
        residencyValue,
      ),
      residencyName: notificationTravellerName(residencyValue),
    },
  });

  return {
    name: selectedCountryName,
    code: selectedCountryCode,
    flag:
      firstString(data.countryFlag, data.CountryFlag, data.flag, data.Flag) ||
      '',
    currency: firstString(data.currency, data.Currency) || '',
    continent: firstString(data.continent, data.Continent) || '',
    nationality: travellerContext.nationalityName || '',
    residency: travellerContext.residencyName || '',
    nationalityCode: travellerContext.nationalityCode,
    residencyCode: travellerContext.residencyCode,
    popularCities: [],
    acronyms: [],
  };
};
