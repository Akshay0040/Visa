import AsyncStorage from '@react-native-async-storage/async-storage';
import { Country } from '../common/CountrySelectorModal';

const NATIONALITY_KEY = 'userNationality';
const RESIDENCY_KEY = 'userResidency';

export const storeUserData = async (nationality: Country, residency: Country) => {
    try {
        await AsyncStorage.setItem(NATIONALITY_KEY, JSON.stringify(nationality));
        await AsyncStorage.setItem(RESIDENCY_KEY, JSON.stringify(residency));
        console.log('✅ User data stored successfully');
    } catch (error) {
        console.error('❌ Error saving user data:', error);
    }
};

export const getUserData = async (): Promise<{
    nationality: Country | null;
    residency: Country | null;
}> => {
    try {
        const nationalityData = await AsyncStorage.getItem(NATIONALITY_KEY);
        const residencyData = await AsyncStorage.getItem(RESIDENCY_KEY);

        return {
            nationality: nationalityData ? JSON.parse(nationalityData) : null,
            residency: residencyData ? JSON.parse(residencyData) : null,
        };
    } catch (error) {
        console.error('❌ Error reading user data:', error);
        return { nationality: null, residency: null };
    }
};

export const clearUserData = async () => {
    try {
        await AsyncStorage.multiRemove([NATIONALITY_KEY, RESIDENCY_KEY]);
        console.log('🧹 User data cleared successfully');
    } catch (error) {
        console.error('❌ Error clearing user data:', error);
    }
};
