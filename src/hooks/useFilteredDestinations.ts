import { useMemo } from "react";

/**
 * Custom hook to filter destination data.
 * Works with both local JSON and API data as long as the structure matches.
 *
 * @param allDestinations - Complete list of destinations (from JSON or API)
 * @param filterType - The type of filter (e.g., "visa" or "date")
 * @param filterValue - The selected filter value (e.g., "evisa", "arrival")
 * @returns Filtered list of destinations
 */
export const useFilteredDestinations = (
    allDestinations: any[],
    filterType: string,
    filterValue: string
) => {
    return useMemo(() => {
        // Safety check
        if (!allDestinations || allDestinations.length === 0) {
            return [];
        }

        // For visa mode filtering
        if (filterType === "visa") {
            return allDestinations.filter(
                (item) =>
                    item.visaType &&
                    item.visaType.toLowerCase() === filterValue.toLowerCase()
            );
        }

        // Placeholder for TravelDateScreen (future use)
        if (filterType === "date") {
            switch (filterValue) {
                case "rightaway":
                    return allDestinations.slice(0, 3);
                case "nextfewdays":
                    return allDestinations.slice(0, 5);
                case "withinmonth":
                    return allDestinations.slice(0, 8);
                case "beyondmonth":
                    return allDestinations.slice(0, 10);
                default:
                    return allDestinations;
            }
        }


        // Default: return all data
        return allDestinations;
    }, [allDestinations, filterType, filterValue]);
};
