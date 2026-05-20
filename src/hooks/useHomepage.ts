import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DeviceEventEmitter } from 'react-native';
import { getHomepage } from '../services/b2cService';
import { useApiLanguage } from './useApiLanguage';
import { USER_DATA_CHANGED_EVENT } from '../utils/onBoardStorage';
import { resolveStoredTravellerContext } from '../utils/travellerContext';
import type {
  B2CCountry,
  DestinationSummary,
  HomepageAggregateResponse,
  ProcessingTimeOption,
  VisaModeOption,
} from '../services/b2cTypes';

export interface UseHomepageState {
  data: HomepageAggregateResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

// Single source of truth for the home screen. Resolves traveller context from
// storage/market, fires one /v1/homepage call, hands the result to every
// consumer through selectors. Hoist this at the App level — never call it
// from individual cards or you'll get one fetch per child.
//
// Refetch triggers:
//   - language change (i18n)
//   - manual refetch() call
//   - stored traveller context change (nat/res). Mobile has no storage event
//     bus, so we poll AsyncStorage on a 2s interval — matches the polling
//     pattern NationalityWidget already uses for the same data. Without this,
//     destinations and prices stay scoped to the previous nationality after
//     a Nat/Res modal save until the next app restart.
const TRAVELLER_POLL_INTERVAL_MS = 2000;

export const useHomepage = (): UseHomepageState => {
  const language = useApiLanguage();
  const [data, setData] = useState<HomepageAggregateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [travellerKey, setTravellerKey] = useState<string | null>(null);

  useEffect(() => {
    if (travellerKey === null) return;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const [nationality = '', residency = ''] = travellerKey.split('|');
        const result = await getHomepage(nationality, residency, language);
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e : new Error(String(e)));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [language, refreshTick, travellerKey]);

  // Watch stored traveller context. When the user changes nationality/
  // residency through NationalityWidget or the Nat/Res modal, those flows
  // write to AsyncStorage; this loop notices the change and bumps
  // travellerKey, which re-fires the fetch effect above. The actual fetch
  // is gated by useState dedup — identical key means React skips it.
  useEffect(() => {
    let cancelled = false;
    const checkContext = async () => {
      try {
        const ctx = await resolveStoredTravellerContext();
        const key = `${ctx.nationalityCode || ''}|${ctx.residencyCode || ''}`;
        if (!cancelled) {
          setTravellerKey(prev => (prev === key ? prev : key));
        }
      } catch {
        // swallow — stored-context read failures shouldn't tear down the
        // homepage. Next tick will retry.
      }
    };
    checkContext();
    const interval = setInterval(checkContext, TRAVELLER_POLL_INTERVAL_MS);
    const subscription = DeviceEventEmitter.addListener(
      USER_DATA_CHANGED_EVENT,
      checkContext,
    );
    return () => {
      cancelled = true;
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  const refetch = useCallback(() => setRefreshTick((t: number) => t + 1), []);

  return { data, loading, error, refetch };
};

// React Context wrapper. Use this on the DashBoard tree so every consumer
// (TopDestinations, NationalityWidget, Navbar country picker, VisaModeScreen-
// linked surfaces) shares ONE /v1/homepage fetch instead of N independent
// fetches. Anywhere outside the provider, useHomepageContext returns the
// degenerate "loading=false, data=null" state — that's intentional so unit
// tests of leaf components don't have to wrap everything.
const HomepageContext = createContext<UseHomepageState | null>(null);

export const HomepageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const value = useHomepage();
  const memoized = useMemo(() => value, [value]);
  return React.createElement(HomepageContext.Provider, { value: memoized }, children);
};

export const useHomepageContext = (): UseHomepageState => {
  const ctx = useContext(HomepageContext);
  if (ctx) return ctx;
  // Fallback for components rendered outside the provider (e.g. detached
  // test renders). Returns an empty, non-loading state so consumers degrade
  // gracefully to "no data" rather than crashing.
  return { data: null, loading: false, error: null, refetch: () => {} };
};

export const selectCountries = (
  homepage: HomepageAggregateResponse | null,
): B2CCountry[] => homepage?.Countries ?? [];

// Continent keys are case-sensitive and must match the BE's hardcoded list:
// Asia, Europe, Africa, North America, South America, Oceania, Antarctica.
// See JETT.VISA.B2C.Api GetHomepageQueryHandler.Continents.
export const selectTopDestinations = (
  homepage: HomepageAggregateResponse | null,
  continent: string,
): DestinationSummary[] =>
  Object.values(
    homepage?.TopDestinationsByContinent?.[continent]?.Destinations ?? {},
  );

export const selectDestinationsByContinent = (
  homepage: HomepageAggregateResponse | null,
  continent: string,
): DestinationSummary[] =>
  Object.values(
    homepage?.DestinationsByContinent?.[continent]?.Destinations ?? {},
  );

export const selectAllDestinations = (
  homepage: HomepageAggregateResponse | null,
): DestinationSummary[] =>
  Object.values(homepage?.Destinations?.Destinations ?? {});

export const selectVisaModeChips = (
  homepage: HomepageAggregateResponse | null,
): VisaModeOption[] => homepage?.VisaModes?.VisaModesApplicable ?? [];

export const selectProcessingChips = (
  homepage: HomepageAggregateResponse | null,
): ProcessingTimeOption[] => homepage?.ProcessingTime?.ProcessingTime ?? [];

export const selectWarnings = (
  homepage: HomepageAggregateResponse | null,
): string[] => homepage?.Warnings ?? [];

// Filter the flat eligible list by visa mode code (e.g. "STICKER", "EVISA",
// "NV"). The BE already populated VisaMode per destination from the chosen
// SKU's mode, so this is an O(n) FE filter — no second BE call needed.
export const filterDestinationsByVisaMode = (
  destinations: DestinationSummary[],
  visaMode: string,
): DestinationSummary[] => {
  if (!visaMode) return destinations;
  const target = visaMode.toUpperCase();
  return destinations.filter(d => (d.VisaMode || '').toUpperCase() === target);
};
