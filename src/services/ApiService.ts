import axios, { AxiosRequestConfig } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { storeOAuthTokens, getOAuthTokens, OAuthTokens } from "../utils/oauthStorage";
import { getAuthHeader } from "../common/OAuth";

// dev
// const API_BASE_URL = "https://jettvisa.dev.api.musafirbiz.com/api/";
//Gateway URL
const API_BASE_URL = "https://saas.dev.gateway.musafirbiz.com/api/";

// QA
// const API_BASE_URL = "https://jettvisa.qa.api.musafirbiz.com/api/";
//Gateway URL
// const API_BASE_URL = "https://saas.qa.gateway.musafirbiz.com/api/";
//UAT
// const API_BASE_URL = "https://jettvisa.uat.api.musafirbiz.com/api/";
export const ENTITY_ID = "690d9de767ed2fd1dad34243";

// OAuth Authorization API Base URL
const OAUTH_BASE_URL = "https://saas.dev.api.musafirbiz.com/api/";


/**
 * SECURITY NOTE: TLS Pinning for Production
 * 
 * All API endpoints are using HTTPS (verified).
 * Consider implementing TLS/SSL certificate pinning for production builds to prevent
 * man-in-the-middle attacks. This can be done using libraries like:
 * - react-native-ssl-pinning
 * - Or native implementations in iOS (TrustKit) and Android (Certificate Pinning)
 * 
 * TLS pinning ensures that the app only communicates with servers that present
 * a known, trusted certificate, providing an additional layer of security.
 */

// Runtime validation: Ensure API_BASE_URL always uses HTTPS
// This prevents accidental HTTP usage which would be blocked by iOS with NSAllowsArbitraryLoads = false
if (!API_BASE_URL.startsWith('https://')) {
    throw new Error(
        `SECURITY ERROR: API_BASE_URL must use HTTPS. Current value: ${API_BASE_URL}. ` +
        `iOS requires HTTPS when NSAllowsArbitraryLoads is set to false.`
    );
}

const MAX_RETRIES = 1;

class ApiService {
    /**
     * Call authorization API to get OAuth tokens
     */
    async authorize(): Promise<OAuthTokens> {
        try {
            const authUrl = `${OAUTH_BASE_URL}v1/token/authorize`;
            console.log("🔐 Calling authorization API");

            // Hardcoded request body
            const requestBody = {
                "Context": {
                    "UserAgent": "Mozilla/5.0",
                    "TrackingId": "da865192-197d-4c63-aaa6-568f6001abf6",
                    "TransactionId": "dd2445d9-bfb2-48c6-9311-cfbba3c32375",
                    "IpAddress": "192.168.1.1"
                },
                "Request": "GeWxBz3UdZnAQdXjYO37LhQlpSxJVcK7At4g44pgUMQtd9tCWq3rGbi3FLgl3XWNjVZdhXDleafMpnh4VCDBQI6s98Korp5taF7uAZhReLTDlKQPM3qjAFDajaSMEv4O9xZI/JmHzqsFB26NxXpU8GrTlkOOBxPWIajyrMqWRVvv+bNWi69ZngEPQtHj7hGMxFkQIDWK/saFTmaLAPSvQndGuVoObNQIiro+s1VAs6m8cTzoFQ9+zUvqeU5tlDaqnS9EfnZ9wzniBKTteneicpmm64flEpOTe3lFvA5bZQ58O6OijvCJq3YEyaXFn8C984KLoMuarxxLIW2QrumBZ55tjeWYcAgxHb5IPqCEWwuolm4r8r/d1soQym2SRPkwwn88r9gu++iWawDZMMpI6RwlkONCLzGYkgU3GXS1Xc2krr85c9GNO3h95jpr1MP9nH1cEqxcouYj81RFAaz+2qhucN/AZr+XTTR/v17WWJRF5XzIKR71V7CeETgb9AmOa46Q7CAtqFzYr6Ws6jarPMHnaBDcljEZLZMVDhGzG4n7zKHURNEFk4fY0kvUYISiKyN8o2Xhog+/Aqse5ByRiEuGi1qFSbde100qzmZaQsnyDV+Ydc36n2z8/4OHoyTN7zh4Lj3FK/g/lM4TgFCzIyQYkrgerlyjCeuj4DZg5f4="
            };

            const response = await axios.post(authUrl, requestBody, {
                headers: {
                    "Content-Type": "application/json",
                },
                timeout: 10000,
            });

            const authData = response.data;

            if (authData?.Response?.Auth1dot0) {
                const tokens: OAuthTokens = {
                    consumerKey: authData.Response.Auth1dot0.ConsumerKey,
                    consumerSecret: authData.Response.Auth1dot0.ConsumerSecret,
                    accessToken: authData.Response.Auth1dot0.AccessToken,
                };

                // Store tokens in AsyncStorage
                await storeOAuthTokens(tokens);
                console.log("✅ OAuth tokens stored successfully");

                return tokens;
            } else {
                throw new Error("Invalid authorization response structure");
            }
        } catch (error: any) {
            if (__DEV__) {
                console.log("Legacy authorization unavailable, falling back:", error?.message || error);
            } else {
                console.error("❌ Authorization failed:", error);
            }
            throw error;
        }
    }

    /**
     * Get OAuth headers using OAuth 1.0a signing
     */
    private async getOAuthHeaders(endpoint: string, method: "GET" | "POST" | "PUT" | "DELETE"): Promise<Record<string, string>> {
        let tokens = await getOAuthTokens();

        // If no tokens found, authorize first
        if (!tokens) {
            console.log("⚠️ No OAuth tokens found, authorizing...");
            tokens = await this.authorize();
        }

        // Use OAuth 1.0a signing from OAuth.tsx
        const fullUrl = `${API_BASE_URL}${endpoint}`;
        const oauthHeaders = await getAuthHeader(fullUrl, method);

        return oauthHeaders;
    }

    /**
     * Get current API language from AsyncStorage
     * Falls back to 'en-US' if not set
     */
    private async getApiLanguage(): Promise<string> {
        try {
            const apiLanguage = await AsyncStorage.getItem('apiLanguage');
            return apiLanguage || 'en-US'; // default fallback
        } catch (error) {
            console.warn('Failed to get apiLanguage from AsyncStorage:', error);
            return 'en-US'; // fallback on error
        }
    }

    /**
     * Add or update language parameter in endpoint
     */
    private async appendLanguageToEndpoint(endpoint: string): Promise<string> {
        const language = await this.getApiLanguage();

        // Check if endpoint already has query parameters
        const separator = endpoint.includes('?') ? '&' : '?';

        // Check if language parameter already exists
        if (endpoint.includes('language=')) {
            // Replace existing language parameter
            return endpoint.replace(/language=[^&]*/, `language=${language}`);
        } else {
            // Append new language parameter
            return `${endpoint}${separator}language=${language}`;
        }
    }

    async request<T>(
        endpoint: string,
        payload: any = {},
        method: "GET" | "POST" | "PUT" | "DELETE" = "POST",
        skipLangAppend: boolean = false
    ): Promise<T> {
        let lastError: any;

        // ✅ Automatically append language to endpoint
        const finalEndpoint = skipLangAppend
            ? endpoint
            : await this.appendLanguageToEndpoint(endpoint);


        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                const fullUrl = `${API_BASE_URL}${finalEndpoint}`;
                // Security check: Ensure all API URLs use HTTPS
                // This is critical when NSAllowsArbitraryLoads = false on iOS
                if (!fullUrl.startsWith('https://')) {
                    throw new Error(
                        `SECURITY ERROR: API request URL must use HTTPS. URL: ${fullUrl}. ` +
                        `This will be blocked by iOS with NSAllowsArbitraryLoads = false.`
                    );
                }

                // Get OAuth headers using OAuth 1.0a signing
                const oauthHeaders = await this.getOAuthHeaders(finalEndpoint, method);

                const config: AxiosRequestConfig = {
                    url: fullUrl,
                    method,
                    data: method !== "GET" && method !== "DELETE" ? payload : undefined,
                    params: method === "GET" ? payload : undefined,
                    headers: {
                        ...oauthHeaders, // getAuthHeader already includes Content-Type
                    },
                    timeout: 10000, // 10s timeout per request
                };

                const response = await axios.request<T>(config);
                return response.data;
            } catch (error: any) {
                lastError = error?.response?.data || { message: error.message || "Network error" };

                if (__DEV__) {
                    console.log(`Legacy API attempt ${attempt} failed, falling back:`, lastError);
                } else {
                    console.warn(`API attempt ${attempt} failed:`, lastError);
                }

                if (attempt < MAX_RETRIES) {
                    // exponential backoff before retry
                    await new Promise<void>((resolve) => setTimeout(() => resolve(), attempt * 1000));
                }
            }
        }

        throw lastError;
    }
}

export default new ApiService();
