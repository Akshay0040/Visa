import axios, { AxiosRequestConfig } from "axios";
// dev
// const API_BASE_URL = "https://jettvisa.dev.api.musafirbiz.com/api/";
//QA
const API_BASE_URL = "https://jettvisa.qa.api.musafirbiz.com/api/";
//UAT
// const API_BASE_URL = "https://jettvisa.uat.api.musafirbiz.com/api/";

const MAX_RETRIES = 3;

class ApiService {
    async request<T>(
        endpoint: string,
        payload: any = {},
        method: "GET" | "POST" | "PUT" | "DELETE" = "POST"
    ): Promise<T> {
        let lastError: any;

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                const config: AxiosRequestConfig = {
                    url: `${API_BASE_URL}${endpoint}`,
                    method,
                    data: method !== "GET" && method !== "DELETE" ? payload : undefined,
                    params: method === "GET" ? payload : undefined,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Bearer YOUR_TOKEN_HERE", // optional
                    },
                    timeout: 10000, // 10s timeout per request
                };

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
