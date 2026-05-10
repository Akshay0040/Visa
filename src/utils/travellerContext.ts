import { getUserData } from './onBoardStorage';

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
};

type StoredTravellerData = Awaited<ReturnType<typeof getUserData>>;

export const normalizeIsoCode2 = (value?: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return /^[A-Za-z]{2}$/.test(trimmed) ? trimmed.toUpperCase() : undefined;
};

const firstString = (...values: unknown[]): string | undefined =>
  values.find(
    value => typeof value === 'string' && value.trim().length > 0,
  ) as string | undefined;

const normalizeName = (value?: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const normalizeTravellerContext = (
  input?: TravellerContextInput | null,
): Omit<TravellerContext, 'source'> => ({
  nationalityCode: normalizeIsoCode2(input?.nationalityCode),
  nationalityName: normalizeName(input?.nationalityName),
  residencyCode: normalizeIsoCode2(input?.residencyCode),
  residencyName: normalizeName(input?.residencyName),
});

const hasTravellerContext = (
  context: Omit<TravellerContext, 'source'>,
): boolean =>
  Boolean(
    context.nationalityCode ||
      context.nationalityName ||
      context.residencyCode ||
      context.residencyName,
  );

export const resolveTravellerContext = ({
  profileContext,
  storageContext,
  marketContext,
}: ResolveTravellerContextOptions = {}): TravellerContext => {
  const candidates: Array<{
    source: TravellerContextSource;
    context?: TravellerContextInput | null;
  }> = [
    { source: 'profile', context: profileContext },
    { source: 'storage', context: storageContext },
    { source: 'market', context: marketContext },
  ];

  for (const candidate of candidates) {
    const context = normalizeTravellerContext(candidate.context);
    if (hasTravellerContext(context)) {
      return {
        ...context,
        source: candidate.source,
      };
    }
  }

  return { source: 'default' };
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
  marketContext,
}: Omit<ResolveTravellerContextOptions, 'storageContext'> = {}) => {
  const stored = await getUserData();
  return resolveTravellerContext({
    profileContext,
    storageContext: storedDataToTravellerContextInput(stored),
    marketContext,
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
