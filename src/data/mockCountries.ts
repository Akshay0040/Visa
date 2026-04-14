/**
 * Mock country data for local development (__DEV__ only).
 * PascalCase fields to match real B2C API upstream response.
 * Used as fallback when API is unreachable.
 */

export interface MockCountry {
  Id: string;
  Nationality: string;
  Residency: string;
  Flag: string;
  IsoCode2: string;
  CurrencyCode: string;
  Continent: string;
  PopularCities: string[];
  Acronyms: string[];
}

export const mockCountriesRaw: MockCountry[] = [
  { Id: 'IN', Nationality: 'Indian', Residency: 'India', Flag: 'https://flagcdn.com/w160/in.png', IsoCode2: 'IN', CurrencyCode: 'INR', Continent: 'Asia', PopularCities: ['Delhi', 'Mumbai', 'Bangalore'], Acronyms: ['IND'] },
  { Id: 'AE', Nationality: 'Emirati', Residency: 'UAE', Flag: 'https://flagcdn.com/w160/ae.png', IsoCode2: 'AE', CurrencyCode: 'AED', Continent: 'Asia', PopularCities: ['Dubai', 'Abu Dhabi'], Acronyms: ['UAE'] },
  { Id: 'US', Nationality: 'American', Residency: 'USA', Flag: 'https://flagcdn.com/w160/us.png', IsoCode2: 'US', CurrencyCode: 'USD', Continent: 'North America', PopularCities: ['New York', 'Los Angeles'], Acronyms: ['USA'] },
  { Id: 'GB', Nationality: 'British', Residency: 'United Kingdom', Flag: 'https://flagcdn.com/w160/gb.png', IsoCode2: 'GB', CurrencyCode: 'GBP', Continent: 'Europe', PopularCities: ['London', 'Manchester'], Acronyms: ['UK'] },
  { Id: 'DE', Nationality: 'German', Residency: 'Germany', Flag: 'https://flagcdn.com/w160/de.png', IsoCode2: 'DE', CurrencyCode: 'EUR', Continent: 'Europe', PopularCities: ['Berlin', 'Munich'], Acronyms: ['DEU'] },
  { Id: 'FR', Nationality: 'French', Residency: 'France', Flag: 'https://flagcdn.com/w160/fr.png', IsoCode2: 'FR', CurrencyCode: 'EUR', Continent: 'Europe', PopularCities: ['Paris', 'Lyon'], Acronyms: ['FRA'] },
  { Id: 'JP', Nationality: 'Japanese', Residency: 'Japan', Flag: 'https://flagcdn.com/w160/jp.png', IsoCode2: 'JP', CurrencyCode: 'JPY', Continent: 'Asia', PopularCities: ['Tokyo', 'Osaka'], Acronyms: ['JPN'] },
  { Id: 'AU', Nationality: 'Australian', Residency: 'Australia', Flag: 'https://flagcdn.com/w160/au.png', IsoCode2: 'AU', CurrencyCode: 'AUD', Continent: 'Oceania', PopularCities: ['Sydney', 'Melbourne'], Acronyms: ['AUS'] },
  { Id: 'RU', Nationality: 'Russian', Residency: 'Russia', Flag: 'https://flagcdn.com/w160/ru.png', IsoCode2: 'RU', CurrencyCode: 'RUB', Continent: 'Europe', PopularCities: ['Moscow', 'Saint Petersburg'], Acronyms: ['RUS'] },
  { Id: 'SA', Nationality: 'Saudi', Residency: 'Saudi Arabia', Flag: 'https://flagcdn.com/w160/sa.png', IsoCode2: 'SA', CurrencyCode: 'SAR', Continent: 'Asia', PopularCities: ['Riyadh', 'Jeddah'], Acronyms: ['KSA'] },
  { Id: 'CN', Nationality: 'Chinese', Residency: 'China', Flag: 'https://flagcdn.com/w160/cn.png', IsoCode2: 'CN', CurrencyCode: 'CNY', Continent: 'Asia', PopularCities: ['Beijing', 'Shanghai'], Acronyms: ['CHN'] },
  { Id: 'CA', Nationality: 'Canadian', Residency: 'Canada', Flag: 'https://flagcdn.com/w160/ca.png', IsoCode2: 'CA', CurrencyCode: 'CAD', Continent: 'North America', PopularCities: ['Toronto', 'Vancouver'], Acronyms: ['CAN'] },
  { Id: 'TR', Nationality: 'Turkish', Residency: 'Turkey', Flag: 'https://flagcdn.com/w160/tr.png', IsoCode2: 'TR', CurrencyCode: 'TRY', Continent: 'Asia', PopularCities: ['Istanbul', 'Ankara'], Acronyms: ['TUR'] },
  { Id: 'EG', Nationality: 'Egyptian', Residency: 'Egypt', Flag: 'https://flagcdn.com/w160/eg.png', IsoCode2: 'EG', CurrencyCode: 'EGP', Continent: 'Africa', PopularCities: ['Cairo', 'Alexandria'], Acronyms: ['EGY'] },
  { Id: 'TH', Nationality: 'Thai', Residency: 'Thailand', Flag: 'https://flagcdn.com/w160/th.png', IsoCode2: 'TH', CurrencyCode: 'THB', Continent: 'Asia', PopularCities: ['Bangkok', 'Chiang Mai'], Acronyms: ['THA'] },
  { Id: 'SG', Nationality: 'Singaporean', Residency: 'Singapore', Flag: 'https://flagcdn.com/w160/sg.png', IsoCode2: 'SG', CurrencyCode: 'SGD', Continent: 'Asia', PopularCities: ['Singapore'], Acronyms: ['SGP'] },
  { Id: 'AZ', Nationality: 'Azerbaijani', Residency: 'Azerbaijan', Flag: 'https://flagcdn.com/w160/az.png', IsoCode2: 'AZ', CurrencyCode: 'AZN', Continent: 'Asia', PopularCities: ['Baku'], Acronyms: ['AZE'] },
  { Id: 'MY', Nationality: 'Malaysian', Residency: 'Malaysia', Flag: 'https://flagcdn.com/w160/my.png', IsoCode2: 'MY', CurrencyCode: 'MYR', Continent: 'Asia', PopularCities: ['Kuala Lumpur'], Acronyms: ['MYS'] },
  { Id: 'PK', Nationality: 'Pakistani', Residency: 'Pakistan', Flag: 'https://flagcdn.com/w160/pk.png', IsoCode2: 'PK', CurrencyCode: 'PKR', Continent: 'Asia', PopularCities: ['Karachi', 'Lahore'], Acronyms: ['PAK'] },
];

/**
 * Map PascalCase mock data to the camelCase shape that existing components expect.
 * This mapping layer will be removed when components switch to b2cService.
 */
export const mockCountries = mockCountriesRaw.map(c => ({
  id: c.Id,
  nationality: c.Nationality,
  residency: c.Residency,
  flag: c.Flag,
  code: c.IsoCode2,
  currency: c.CurrencyCode,
  continent: c.Continent,
  popularCities: c.PopularCities,
  acronyms: c.Acronyms,
}));
