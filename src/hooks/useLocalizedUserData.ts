import { useState, useEffect, useMemo } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { getUserData, USER_DATA_CHANGED_EVENT } from '../utils/onBoardStorage';
import { useTranslation } from 'react-i18next';
import { Country } from '../common/CountrySelectorModal';
import {
    getCountrySelectorItems,
    toCountrySelectorItems,
} from '../services/b2cService';
import { selectCountries, useHomepageContext } from './useHomepage';

interface LocalizedUserData {
    nationality: Country | null;
    residency: Country | null;
    loading: boolean;
}

/**
 * Hook to get user nationality and residency with localized names
 * Fetches countries from API with current language and matches stored data by code
 */
export const useLocalizedUserData = (): LocalizedUserData => {
    const [nationality, setNationality] = useState<Country | null>(null);
    const [residency, setResidency] = useState<Country | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshTick, setRefreshTick] = useState(0);
    const { i18n } = useTranslation();
    const { data: homepage, loading: homepageLoading } = useHomepageContext();
    const homepageCountries = useMemo(
        () => toCountrySelectorItems(selectCountries(homepage)),
        [homepage],
    );

    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(
            USER_DATA_CHANGED_EVENT,
            () => setRefreshTick(tick => tick + 1),
        );
        return () => subscription.remove();
    }, []);

    useEffect(() => {
        if (homepageLoading && homepageCountries.length === 0) {
            setLoading(true);
            return;
        }

        const fetchLocalizedData = async () => {
            setLoading(true);
            try {
                const mapped =
                    homepageCountries.length > 0
                        ? homepageCountries
                        : await getCountrySelectorItems();
                const storedData = await getUserData();

                if (storedData.nationality?.code) {
                    const matchedNationality = mapped.find(
                        c => c.code === storedData.nationality!.code,
                    );
                    setNationality(
                        matchedNationality
                            ? {
                                ...matchedNationality,
                                name: matchedNationality.nationality || matchedNationality.name,
                            }
                            : storedData.nationality,
                    );
                } else {
                    setNationality(null);
                }

                if (storedData.residency?.code) {
                    const matchedResidency = mapped.find(
                        c => c.code === storedData.residency!.code,
                    );
                    setResidency(
                        matchedResidency
                            ? {
                                ...matchedResidency,
                                name: matchedResidency.residency || matchedResidency.name,
                            }
                            : storedData.residency,
                    );
                } else {
                    setResidency(null);
                }
            } catch (error) {
                // Fallback: use stored data directly on error
                const storedData = await getUserData();
                setNationality(storedData.nationality);
                setResidency(storedData.residency);
            } finally {
                setLoading(false);
            }
        };

        fetchLocalizedData();
    }, [i18n.language, refreshTick, homepageCountries, homepageLoading]); // ✅ Re-fetch when language/traveller context changes

    return { nationality, residency, loading };
};
