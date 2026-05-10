import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  buildCountryFromNotificationData,
  withStoredTravellerContext,
} from '../src/utils/travellerContext';
import { storeUserData } from '../src/utils/onBoardStorage';

describe('travellerContext', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('adds stored nationality and residency codes to destination search navigation', async () => {
    await storeUserData(
      {
        code: 'IN',
        name: 'Indian',
        nationality: 'Indian',
        residency: 'India',
        flag: '',
      },
      {
        code: 'AE',
        name: 'United Arab Emirates',
        nationality: 'Emirati',
        residency: 'United Arab Emirates',
        flag: '',
      },
    );

    const selectedCountry = await withStoredTravellerContext({
      code: 'DE',
      name: 'Germany',
      flag: '',
      currency: 'EUR',
      continent: 'Europe',
      nationality: '',
      residency: '',
      popularCities: [],
      acronyms: [],
    });

    expect(selectedCountry).toMatchObject({
      code: 'DE',
      nationalityCode: 'IN',
      residencyCode: 'AE',
    });
  });

  it('keeps existing traveller context codes on destination route data', async () => {
    await storeUserData(
      { code: 'IN', name: 'Indian', flag: '' },
      { code: 'AE', name: 'United Arab Emirates', flag: '' },
    );

    const selectedCountry = await withStoredTravellerContext({
      code: 'FR',
      name: 'France',
      nationalityCode: 'GB',
      residencyCode: 'US',
    });

    expect(selectedCountry.nationalityCode).toBe('GB');
    expect(selectedCountry.residencyCode).toBe('US');
  });

  it('builds country route params from B2C-style notification casing', () => {
    expect(
      buildCountryFromNotificationData({
        CountryName: 'United Arab Emirates',
        IsoCode2: 'AE',
        CountryFlag: 'https://flag.example/ae.png',
        Currency: 'AED',
        Continent: 'Asia',
        Nationality: 'IN',
        Residency: 'AE',
      }),
    ).toMatchObject({
      name: 'United Arab Emirates',
      code: 'AE',
      flag: 'https://flag.example/ae.png',
      currency: 'AED',
      continent: 'Asia',
      nationalityCode: 'IN',
      residencyCode: 'AE',
    });
  });

  it('returns null for country notification payloads without destination identity', () => {
    expect(buildCountryFromNotificationData({ Currency: 'EUR' })).toBeNull();
  });
});
