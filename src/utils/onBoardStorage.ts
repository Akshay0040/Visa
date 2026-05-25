import AsyncStorage from '@react-native-async-storage/async-storage';
import { DeviceEventEmitter } from 'react-native';
import { Country } from '../common/CountrySelectorModal';

const NATIONALITY_KEY = 'userNationality';
const RESIDENCY_KEY = 'userResidency';
export const USER_DATA_CHANGED_EVENT = 'userDataChanged';

export const storeUserData = async (
    nationality: Country | null,
    residency: Country | null,
) => {
    try {
        if (nationality) {
            await AsyncStorage.setItem(NATIONALITY_KEY, JSON.stringify(nationality));
        } else {
            await AsyncStorage.removeItem(NATIONALITY_KEY);
        }
        if (residency) {
            await AsyncStorage.setItem(RESIDENCY_KEY, JSON.stringify(residency));
        } else {
            await AsyncStorage.removeItem(RESIDENCY_KEY);
        }
        DeviceEventEmitter.emit(USER_DATA_CHANGED_EVENT);
    } catch (error) {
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
        return { nationality: null, residency: null };
    }
};

export const clearUserData = async () => {
    try {
        await AsyncStorage.multiRemove([NATIONALITY_KEY, RESIDENCY_KEY]);
        DeviceEventEmitter.emit(USER_DATA_CHANGED_EVENT);
    } catch (error) {
    }
};
