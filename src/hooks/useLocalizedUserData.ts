import { useState, useEffect } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { getUserData, USER_DATA_CHANGED_EVENT } from '../utils/onBoardStorage';
import ApiService from '../services/ApiService';
import { useTranslation } from 'react-i18next';
import { Country } from '../common/CountrySelectorModal';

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

    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(
            USER_DATA_CHANGED_EVENT,
            () => setRefreshTick(tick => tick + 1),
        );
        return () => subscription.remove();
    }, []);

    useEffect(() => {
        const fetchLocalizedData = async () => {
            setLoading(true);
            try {
                // Fetch countries with current language
                const result: any = await ApiService.request("v1/visa/countries/all", "", "GET");

                if (result?.response && Array.isArray(result.response)) {
                    const mapped = result.response.map((item: any) => ({
                        id: item.id || item.isoCode || Math.random().toString(),
                        nationality: item.nationality || "",
                        residency: item.residency || "",
                        flag: item.flag || "",
                        code: item.isoCode || "",
                        currency: item.currencyCode || "",
                        continent: item.continent || "",
                        popularCities: item.popularCities || [],
                        acronyms: item.acronyms || [],
                    }));

                    // Get stored user data
                    const storedData = await getUserData();

                    // Match stored nationality with localized data by code
                    if (storedData.nationality && storedData.nationality.code) {
                        const matchedNationality = mapped.find(
                            (c: any) => c.code === storedData.nationality!.code
                        );
                        if (matchedNationality) {
                            setNationality({
                                ...matchedNationality,
                                name: matchedNationality.nationality, // Use localized nationality name
                            });
                        } else {
                            // Fallback to stored data if not found
                            setNationality(storedData.nationality);
                        }
                    } else {
                        setNationality(null);
                    }

                    // Match stored residency with localized data by code
                    if (storedData.residency && storedData.residency.code) {
                        const matchedResidency = mapped.find(
                            (c: any) => c.code === storedData.residency!.code
                        );
                        if (matchedResidency) {
                            setResidency({
                                ...matchedResidency,
                                name: matchedResidency.residency, // Use localized residency name
                            });
                        } else {
                            // Fallback to stored data if not found
                            setResidency(storedData.residency);
                        }
                    } else {
                        setResidency(null);
                    }
                } else {
                    // Fallback: use stored data directly if API fails
                    const storedData = await getUserData();
                    setNationality(storedData.nationality);
                    setResidency(storedData.residency);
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
    }, [i18n.language, refreshTick]); // ✅ Re-fetch when language/traveller context changes

    return { nationality, residency, loading };
};
