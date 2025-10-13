import AsyncStorage from "@react-native-async-storage/async-storage";
import { Destination } from "../components/homescreen/SearchDestinationModal";

const RECENT_SEARCHES_KEY = "recent_destinations";

/**
 * Get all saved recent destinations from AsyncStorage
 */
export const getRecentDestinations = async (): Promise<Destination[]> => {
    try {
        const data = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.log("Error reading recent destinations:", error);
        return [];
    }
};

/**
 * Save a destination to recent list (max 3, no duplicates)
 */
export const saveRecentDestination = async (
    destination: Destination
): Promise<Destination[]> => {
    try {
        const current = await getRecentDestinations();
        const updated = [
            destination,
            ...current.filter((item) => item.code !== destination.code),
        ].slice(0, 5);

        await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
        return updated;
    } catch (error) {
        console.log("Error saving recent destination:", error);
        return [];
    }
};

/**
 * Clear all recent destinations (optional utility)
 */
export const clearRecentDestinations = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch (error) {
        console.log("Error clearing recent destinations:", error);
    }
};
