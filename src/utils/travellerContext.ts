import { getUserData } from './onBoardStorage';

type CountryRouteData = {
  nationality?: string;
  nationalityCode?: string;
  residency?: string;
  residencyCode?: string;
};

const toIsoCode2 = (value?: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return /^[A-Za-z]{2}$/.test(trimmed) ? trimmed.toUpperCase() : undefined;
};

export const withStoredTravellerContext = async <T extends CountryRouteData>(
  destination: T,
): Promise<T> => {
  const stored = await getUserData();
  const nationalityCode =
    toIsoCode2(destination.nationalityCode) ||
    toIsoCode2(stored.nationality?.code);
  const residencyCode =
    toIsoCode2(destination.residencyCode) || toIsoCode2(stored.residency?.code);

  return {
    ...destination,
    nationality:
      destination.nationality ||
      stored.nationality?.nationality ||
      stored.nationality?.name,
    residency:
      destination.residency ||
      stored.residency?.residency ||
      stored.residency?.name,
    nationalityCode,
    residencyCode,
  };
};

const firstString = (...values: unknown[]): string | undefined =>
  values.find(
    value => typeof value === 'string' && value.trim().length > 0,
  ) as string | undefined;

export const buildCountryFromNotificationData = (data: Record<string, any>) => {
  const selectedCountryCode =
    toIsoCode2(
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

  const nationalityCode = toIsoCode2(
    firstString(
      data.nationalityCode,
      data.NationalityCode,
      data.nationalityIsoCode2,
      data.NationalityIsoCode2,
      data.NationalityISOCode2,
      data.Nationality,
    ),
  );
  const residencyCode = toIsoCode2(
    firstString(
      data.residencyCode,
      data.ResidencyCode,
      data.residencyIsoCode2,
      data.ResidencyIsoCode2,
      data.ResidencyISOCode2,
      data.Residency,
    ),
  );

  return {
    name: selectedCountryName,
    code: selectedCountryCode,
    flag:
      firstString(data.countryFlag, data.CountryFlag, data.flag, data.Flag) ||
      '',
    currency: firstString(data.currency, data.Currency) || '',
    continent: firstString(data.continent, data.Continent) || '',
    nationality:
      firstString(data.nationality, data.Nationality) || selectedCountryName,
    residency: firstString(data.residency, data.Residency) || selectedCountryName,
    nationalityCode,
    residencyCode,
    popularCities: [],
    acronyms: [],
  };
};
