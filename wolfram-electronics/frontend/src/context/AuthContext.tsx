import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from "react";
import { buildApiUrl } from "../utils/apiConfig";

export interface User {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    createdAt: string;
    updatedAt: string;
}

interface AuthContextType {
    user: User | null;
    accessToken: string | null;
    login: (user: User, accessToken: string, refreshToken: string) => void;
    logout: () => void;
    refreshAccessToken: () => Promise<string | null>;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const REFRESH_TOKEN_STORAGE_KEY = "wolfram-electronics-refresh-token";
const USER_STORAGE_KEY = "wolfram-electronics-user";

export function AuthProvider({ children }: { children: ReactNode }) {
    // Access token stored in memory only
    const [accessToken, setAccessToken] = useState<string | null>(null);
    
    // User data loaded from localStorage on init
    // const [user, setUser] = useState(() => {
    const [user, setUser] = useState<User | null>(() => {
        try {
            const stored = localStorage.getItem(USER_STORAGE_KEY);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (error) {
            console.error("Failed to load user from localStorage:", error);
        }
        return null;
    });

    const logout = useCallback(() => {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
        
        // Revoke token on backend
        if (refreshToken) {
            fetch(buildApiUrl("users/revoke"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ refreshToken }),
            }).catch(console.error);
        }
        
        setUser(null);
        setAccessToken(null);
        localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
    }, []);

    const refreshAccessToken = useCallback(async (): Promise<string | null> => {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
        if (!refreshToken) {
            console.log("No refresh token found in localStorage");
            return null;
        }

        try {
            const response = await fetch(buildApiUrl("users/refresh"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ refreshToken }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Token refresh failed:", response.status, errorText);
                throw new Error(`Token refresh failed: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            
            // Update tokens and user
            setAccessToken(data.accessToken);
            localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, data.refreshToken);
            setUser(data.user);
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
            
            return data.accessToken;
        } catch (error) {
            console.error("Failed to refresh token:", error);
            // Only logout if its not a network error and we have a refresh token
            if (error instanceof Error && !error.message.includes("Failed to fetch")) {
                logout();
            }
            return null;
        }
    }, [logout]);

    const login = useCallback((userData: User, accessTokenValue: string, refreshToken: string) => {
        setUser(userData);
        setAccessToken(accessTokenValue);
        localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    }, []);

    // Try to refresh token on mount if refresh token exists but no access token
    // This handles page refreshes where access token is lost from memory
    // We add a small delay to allow OAuth callbacks to complete first
    useEffect(() => {
        // Check if we are on the login page with OAuth tokens (OAuth callback in progress)
        const isOAuthCallback = window.location.pathname === "/login" && 
            (window.location.search.includes("accessToken=") || window.location.search.includes("refreshToken="));
        
        if (isOAuthCallback) {
            // Dont refresh if OAuth callback is in progress - let the LoginPage handle it
            return;
        }
        
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
        
        // Only refresh if:
        // 1. We have a refresh token
        // 2. We have a user (loaded from localStorage on mount, meaning we were logged in before)
        // 3. We dont have an access token in memory (it was lost on page reload)
        // Add a small delay to ensure OAuth callbacks complete first
        if (refreshToken && user && !accessToken) {
            const timeoutId = setTimeout(() => {
                console.log("Attempting to refresh token on mount (page reload detected)");
                refreshAccessToken().catch((error) => {
                    console.error("Failed to refresh token on mount:", error);
                    // logout() is called inside refreshAccessToken if needed
                });
            }, 100); // Small delay to allow OAuth callbacks to complete
            
            return () => clearTimeout(timeoutId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Only run once on mount

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                login,
                logout,
                refreshAccessToken,
                isAuthenticated: user !== null && accessToken !== null,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}



// export const useAuth = () => {
//     const context = useContext(AuthContext);
//     if (context === undefined) {
//         throw new Error("useAuth must be used within an AuthProvider");
//     }
//     return context;
// };