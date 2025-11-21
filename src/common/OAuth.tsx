import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
import OAuth from 'oauth-1.0a';

/**
 * Interface representing OAuth Token.
 * @interface
 */
interface Token {
    key: string;
    secret: string;
}

/**
 * Interface representing the request data for OAuth signing.
 * @interface
 */
interface RequestData {
    url: string;
    method: string;

}

/**
 * Method Name: getAuthHeader
 * Description: Generates OAuth 1.0a authorization headers for API requests.
 *              Fetches consumer key, consumer secret, and access token from AsyncStorage.
 *              Uses HMAC-SHA1 signature method with Base64 encoding.
 *
 * @async
 * @function
 *
 * @param {string} endpoint - The API endpoint URL for which the OAuth header will be generated.
 * @param {'GET' | 'POST' | 'PUT' | 'DELETE'} [method='GET'] - HTTP method for the request.
 *
 * @returns {Promise<{ Authorization: string }>} - A Promise that resolves to an object containing the Authorization header.
 
 */

export async function getAuthHeader(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
): Promise<Record<string, string>> {

    const key = (await AsyncStorage.getItem("ConsumerKey")) ?? "";
    const consumerSecret = (await AsyncStorage.getItem("ConsumerSecret")) ?? "";
    const accessToken = (await AsyncStorage.getItem("AccessToken")) ?? "";

    // console.log("##GateWayUrlKey", key);
    // console.log("##GateWayUrlSecrt", consumerSecret);
    // console.log("##GateWayUrlToken", accessToken);

    const oauth = new OAuth({
        consumer: {
            key,
            secret: consumerSecret,
        },
        signature_method: 'HMAC-SHA1',
        hash_function(baseString: string, key: string): string {
            return CryptoJS.HmacSHA1(baseString, key).toString(CryptoJS.enc.Base64);
        },
    });

    const token: Token = {
        key: accessToken,
        secret: ""
    };

    const requestData: RequestData = {
        url: `${endpoint}`,
        method,
    };

    const oauthData = oauth.authorize(requestData, token);
    const oauthHeader = oauth.toHeader(oauthData);
    // console.log("##GateWayHeader", oauthHeader);
    return {
        'Content-Type': 'application/json',
        ...oauthHeader,
    };
}



