import { useAuth } from "../context/AuthContext";

let authContext: ReturnType<typeof useAuth> | null = null;

export const setAuthContext = (context: ReturnType<typeof useAuth>) => {
    authContext = context;
};

export const apiClient = async (
    url: string,
    options: RequestInit = {}
): Promise<Response> => {
    const getAuthContext = () => {
        // Try to get from window if available (for non-React contexts)
        if (typeof window !== 'undefined' && (window as any).__authContext) {
            return (window as any).__authContext;
        }
        // console.log(authContext);
        return authContext;
    };

    const context = getAuthContext();
    let accessToken = context?.accessToken;

    // If no access token, try to refresh
    if (!accessToken && context) {
        accessToken = await context.refreshAccessToken();
    }

    // Add Authorization header if we have a token
    const headers = new Headers(options.headers);
    if (accessToken) {
        // console.log(accessToken);
        headers.set("Authorization", `Bearer ${accessToken}`);
    }

    let response = await fetch(url, {
        ...options,
        headers,
    });

    // If 401, try to refresh token and retry once
    if (response.status === 401 && context) {
        // console.log(response.status);
        // console.log(context);
        const newAccessToken = await context.refreshAccessToken();
        // console.log(newAccessToken);
        if (newAccessToken) {
            // console.log(newAccessToken);
            headers.set("Authorization", `Bearer ${newAccessToken}`);
            // console.log(url);
            response = await fetch(url, {
                ...options,
                headers,
            });
        }
    }
    // Siia tuleb hiljem lisada vveel teiste errorite debug koode, sest on olemas ka "network error" võimalused

    return response;
};



