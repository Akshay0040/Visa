import countries from 'world-countries';

// Types localized to nationality widget domain
export type Country = {
  id: string;
  name: string;
  continent: string;
};

export type Continent = {
  id: string;
  name: string;
  countries: Country[];
};

export type Nationality = {
  id: string; // ISO alpha-2
  name: string; // demonym-like
  homeContinent: string;
  allowedContinents: string[];
};

export type NationalityDataResponse = {
  nationalities: Nationality[];
  continents: Continent[];
};

// Helper: Country → Nationality name mapping overrides where needed
const countryToNationalityOverride: Record<string, string> = {
  India: 'Indian',
  Japan: 'Japanese',
  France: 'French',
  Germany: 'German',
  UnitedStates: 'American',
  Canada: 'Canadian',
  China: 'Chinese',
  Vietnam: 'Vietnamese',
  Thailand: 'Thai',
  Italy: 'Italian',
  Spain: 'Spanish',
  Brazil: 'Brazilian',
  Mexico: 'Mexican',
};

// Helper: Determine proper continent name based on country
const getContinentName = (region: string, countryName: string): string => {
  if (region === 'Americas') {
    // South American countries
    const southAmericanCountries = [
      'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 
      'Guyana', 'Paraguay', 'Peru', 'Suriname', 'Uruguay', 'Venezuela'
    ];
    
    if (southAmericanCountries.some(country => countryName.includes(country))) {
      return 'South America';
    }
    return 'North America';
  }
  
  const regionMapping: Record<string, string> = {
    'Europe': 'Europe',
    'Asia': 'Asia', 
    'Africa': 'Africa',
    'Oceania': 'Oceania',
    'Antarctic': 'Antarctica',
  };
  
  return regionMapping[region] || region;
};

// Mock fetch that follows the existing json import pattern for easy swap to real API
export const fetchNationalityData = async (): Promise<NationalityDataResponse> => {
  // Intentionally import visaInfo.json to adhere to the current mock-data pattern in the app
  // We do not depend on its contents here; this allows swapping to a real API later without changing call sites
  await import('../data/visaInfo.json');

  const allCountries: Country[] = countries.map(c => ({
    id: c.cca2,
    name: c.name.common,
    continent: c.region,
  }));

  const continentsMap = new Map<string, Continent>();
  for (const c of allCountries) {
    const continentName = getContinentName(c.continent, c.name);
    const continentKey = continentName; // Use continent name as key for proper separation
    
    if (!continentsMap.has(continentKey)) {
      continentsMap.set(continentKey, { id: continentKey, name: continentName, countries: [] });
    }
    continentsMap.get(continentKey)!.countries.push(c);
  }
  const continents = Array.from(continentsMap.values());

  const nationalities = Array.from(
    new Map(
      countries.map(c => {
        const name = countryToNationalityOverride[c.name.common] || `${c.name.common}`;
        return [
          name,
          {
            id: c.cca2,
            name,
            homeContinent: c.region,
            allowedContinents: [c.region],
          } as Nationality,
        ];
      }),
    ).values(),
  );

  return { nationalities, continents };
};


