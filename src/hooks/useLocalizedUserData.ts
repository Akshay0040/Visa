import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Country } from '../common/CountrySelectorModal';
import { getCountrySelectorItems } from '../services/b2cService';
import { resolveStoredTravellerContext } from '../utils/travellerContext';

interface LocalizedUserData {
    nationality: Country | null;
    residency: Country | null;
    loading: boolean;
}

const fallbackCountryFromContext = (
    code?: string,
    name?: string,
): Country | null =>
    code
        ? {
            code,
            id: code,
            name: name || code,
            flag: `https://flagcdn.com/w80/${code.toLowerCase()}.png`,
        }
        : null;

/**
 * Hook to get user nationality and residency with localized names
 * Fetches countries from API with current language and matches stored data by code
 */
export const useLocalizedUserData = (): LocalizedUserData => {
    const [nationality, setNationality] = useState<Country | null>(null);
    const [residency, setResidency] = useState<Country | null>(null);
    const [loading, setLoading] = useState(true);
    const { i18n } = useTranslation();

    useEffect(() => {
        const fetchLocalizedData = async () => {
            setLoading(true);
            try {
                const mapped = await getCountrySelectorItems();

                if (Array.isArray(mapped)) {
                    const travellerContext = await resolveStoredTravellerContext();

                    // Match resolved nationality with localized data by code
                    if (travellerContext.nationalityCode) {
                        const matchedNationality = mapped.find(
                            (c: any) => c.code === travellerContext.nationalityCode
                        );
                        if (matchedNationality) {
                            setNationality({
                                ...matchedNationality,
                                name: matchedNationality.nationality, // Use localized nationality name
                            });
                        } else {
                            setNationality(
                                fallbackCountryFromContext(
                                    travellerContext.nationalityCode,
                                    travellerContext.nationalityName,
                                ),
                            );
                        }
                    } else {
                        setNationality(null);
                    }

                    // Match resolved residency with localized data by code
                    if (travellerContext.residencyCode) {
                        const matchedResidency = mapped.find(
                            (c: any) => c.code === travellerContext.residencyCode
                        );
                        if (matchedResidency) {
                            setResidency({
                                ...matchedResidency,
                                name: matchedResidency.residency, // Use localized residency name
                            });
                        } else {
                            setResidency(
                                fallbackCountryFromContext(
                                    travellerContext.residencyCode,
                                    travellerContext.residencyName,
                                ),
                            );
                        }
                    } else {
                        setResidency(null);
                    }
                } else {
                    const travellerContext = await resolveStoredTravellerContext();
                    setNationality(
                        fallbackCountryFromContext(
                            travellerContext.nationalityCode,
                            travellerContext.nationalityName,
                        ),
                    );
                    setResidency(
                        fallbackCountryFromContext(
                            travellerContext.residencyCode,
                            travellerContext.residencyName,
                        ),
                    );
                }
            } catch (error) {
                const travellerContext = await resolveStoredTravellerContext();
                setNationality(
                    fallbackCountryFromContext(
                        travellerContext.nationalityCode,
                        travellerContext.nationalityName,
                    ),
                );
                setResidency(
                    fallbackCountryFromContext(
                        travellerContext.residencyCode,
                        travellerContext.residencyName,
                    ),
                );
            } finally {
                setLoading(false);
            }
        };

        fetchLocalizedData();
    }, [i18n.language]); // ✅ Re-fetch when language changes

    return { nationality, residency, loading };
};
