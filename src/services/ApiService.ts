import axios, { AxiosRequestConfig } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// dev
const API_BASE_URL = "https://jettvisa.dev.api.musafirbiz.com/api/";
// QA
// const API_BASE_URL = "https://jettvisa.qa.api.musafirbiz.com/api/";
//UAT
// const API_BASE_URL = "https://jettvisa.uat.api.musafirbiz.com/api/";

const MAX_RETRIES = 3;

class ApiService {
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
                const config: AxiosRequestConfig = {
                    url: `${API_BASE_URL}${finalEndpoint}`,
                    method,
                    data: method !== "GET" && method !== "DELETE" ? payload : undefined,
                    params: method === "GET" ? payload : undefined,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Bearer YOUR_TOKEN_HERE", // optional
                    },
                    timeout: 10000, // 10s timeout per request
                };

                console.log(`🌐 API Request [${method}]:`, config.url); // Debug log

                const response = await axios.request<T>(config);
                return response.data;
            } catch (error: any) {
                lastError = error?.response?.data || { message: error.message || "Network error" };

                console.warn(`API attempt ${attempt} failed:`, lastError);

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