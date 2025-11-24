import AsyncStorage from '@react-native-async-storage/async-storage';

// Use the same keys as expected by OAuth.tsx
const CONSUMER_KEY_KEY = 'ConsumerKey';
const CONSUMER_SECRET_KEY = 'ConsumerSecret';
const ACCESS_TOKEN_KEY = 'AccessToken';

export interface OAuthTokens {
    consumerKey: string;
    consumerSecret: string;
    accessToken: string;
}

/**
 * Store OAuth tokens in AsyncStorage
 */
export const storeOAuthTokens = async (tokens: OAuthTokens): Promise<void> => {
    try {
        await AsyncStorage.multiSet([
            [CONSUMER_KEY_KEY, tokens.consumerKey],
            [CONSUMER_SECRET_KEY, tokens.consumerSecret],
            [ACCESS_TOKEN_KEY, tokens.accessToken],
        ]);
        console.log('✅ OAuth tokens saved successfully');
    } catch (error) {
        console.error('❌ Error saving OAuth tokens:', error);
        throw error;
    }
};

/**
 * Get OAuth tokens from AsyncStorage
 */
export const getOAuthTokens = async (): Promise<OAuthTokens | null> => {
    try {
        const [consumerKey, consumerSecret, accessToken] = await AsyncStorage.multiGet([
            CONSUMER_KEY_KEY,
            CONSUMER_SECRET_KEY,
            ACCESS_TOKEN_KEY,
        ]);

        if (consumerKey[1] && consumerSecret[1] && accessToken[1]) {
            return {
                consumerKey: consumerKey[1],
                consumerSecret: consumerSecret[1],
                accessToken: accessToken[1],
            };
        }
        return null;
    } catch (error) {
        console.error('❌ Error getting OAuth tokens:', error);
        return null;
    }
};

/**
 * Clear OAuth tokens from AsyncStorage
 */
export const clearOAuthTokens = async (): Promise<void> => {
    try {
        await AsyncStorage.multiRemove([CONSUMER_KEY_KEY, CONSUMER_SECRET_KEY, ACCESS_TOKEN_KEY]);
        console.log('✅ OAuth tokens cleared successfully');
    } catch (error) {
        console.error('❌ Error clearing OAuth tokens:', error);
    }
};

