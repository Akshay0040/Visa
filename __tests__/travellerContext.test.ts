import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  buildCountryFromNotificationData,
  resolveTravellerContext,
  withStoredTravellerContext,
} from '../src/utils/travellerContext';
import { storeUserData } from '../src/utils/onBoardStorage';

describe('travellerContext', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('uses profile traveller context before stored context', () => {
    const context = resolveTravellerContext({
      profileContext: {
        nationalityCode: 'gb',
        nationalityName: 'British',
        residencyCode: 'us',
        residencyName: 'United States',
      },
      storageContext: {
        nationalityCode: 'IN',
        nationalityName: 'Indian',
        residencyCode: 'AE',
        residencyName: 'United Arab Emirates',
      },
    });

    expect(context).toEqual({
      nationalityCode: 'GB',
      nationalityName: 'British',
      residencyCode: 'US',
      residencyName: 'United States',
      source: 'profile',
    });
  });

  it('uses stored traveller context before market fallback', () => {
    const context = resolveTravellerContext({
      storageContext: {
        nationalityCode: 'in',
        nationalityName: 'Indian',
        residencyCode: 'ae',
        residencyName: 'United Arab Emirates',
      },
      marketContext: {
        residencyCode: 'QA',
        residencyName: 'Qatar',
      },
    });

    expect(context).toMatchObject({
      nationalityCode: 'IN',
      residencyCode: 'AE',
      source: 'storage',
    });
  });

  it('uses market traveller context before the blank default context', () => {
    const context = resolveTravellerContext({
      marketContext: {
        residencyCode: 'qa',
        residencyName: 'Qatar',
      },
    });

    expect(context).toEqual({
      residencyCode: 'QA',
      residencyName: 'Qatar',
      source: 'market',
    });
  });

  it('normalizes lower and mixed-case ISO2 inputs to uppercase', () => {
    const context = resolveTravellerContext({
      profileContext: {
        nationalityCode: 'iN',
        residencyCode: 'aE',
      },
    });

    expect(context.nationalityCode).toBe('IN');
    expect(context.residencyCode).toBe('AE');
  });

  it('drops invalid ISO2 inputs', () => {
    const context = resolveTravellerContext({
      profileContext: {
        nationalityCode: 'IND',
        residencyCode: '1A',
      },
    });

    expect(context).toEqual({ source: 'default' });
  });

  it('keeps missing traveller context blank for browse-safe default rules', async () => {
    const context = resolveTravellerContext();

    expect(context).toEqual({ source: 'default' });

    const selectedCountry = await withStoredTravellerContext({
      code: 'DE',
      name: 'Germany',
    });

    expect(selectedCountry.nationality).toBeUndefined();
    expect(selectedCountry.residency).toBeUndefined();
    expect(selectedCountry.nationalityCode).toBeUndefined();
    expect(selectedCountry.residencyCode).toBeUndefined();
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

  it('does not fabricate notification traveller context from destination country', () => {
    expect(
      buildCountryFromNotificationData({
        CountryName: 'Germany',
        IsoCode2: 'DE',
      }),
    ).toMatchObject({
      name: 'Germany',
      code: 'DE',
      nationality: '',
      residency: '',
      nationalityCode: undefined,
      residencyCode: undefined,
    });
  });

  it('returns null for country notification payloads without destination identity', () => {
    expect(buildCountryFromNotificationData({ Currency: 'EUR' })).toBeNull();
  });
});
