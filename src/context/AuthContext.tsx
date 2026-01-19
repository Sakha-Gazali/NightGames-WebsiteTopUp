import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

// User data type (sync with database schema)
export interface User {
    id: string;
    email: string;
    username: string;
    full_name: string | null;
    phone_number: string | null;
    role_name: 'admin' | 'user';
    is_active: boolean;
    email_verified: boolean;
    created_at: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
}

interface RegisterData {
    email: string;
    username: string;
    password: string;
    full_name?: string;
    phone_number?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BACKEND_URL = 'http://localhost:3001';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load user from sessionStorage on mount (isolates sessions per tab)
    useEffect(() => {
        // Try sessionStorage first (per-tab)
        let storedUser = sessionStorage.getItem('nightgames_user');

        // Fallback to localStorage for legacy or cross-tab persistence if desired
        // But for multi-account, sessionStorage is better.
        if (!storedUser) {
            storedUser = localStorage.getItem('nightgames_user');
            if (storedUser) {
                // Move it to sessionStorage for this tab
                sessionStorage.setItem('nightgames_user', storedUser);
            }
        }

        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);

                // Verify user still exists in database
                verifyUser(parsedUser.id).catch(() => {
                    sessionStorage.removeItem('nightgames_user');
                    localStorage.removeItem('nightgames_user');
                    setUser(null);
                });
            } catch (error) {
                console.error('Failed to parse stored user:', error);
                sessionStorage.removeItem('nightgames_user');
                localStorage.removeItem('nightgames_user');
            }
        }
        setIsLoading(false);
    }, []);

    // Verify user exists in database
    const verifyUser = async (userId: string): Promise<void> => {
        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/me?userId=${userId}`);
            const data = await response.json();

            if (data.success && data.user) {
                setUser(data.user);
                sessionStorage.setItem('nightgames_user', JSON.stringify(data.user));
            } else {
                throw new Error('User not found');
            }
        } catch (error) {
            console.error('User verification failed:', error);
            throw error;
        }
    };

    // Login function with API call
    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        setIsLoading(true);

        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                setIsLoading(false);
                return { success: false, error: data.error || 'Login failed' };
            }

            if (data.success && data.user) {
                setUser(data.user);
                sessionStorage.setItem('nightgames_user', JSON.stringify(data.user));
                setIsLoading(false);
                return { success: true };
            }

            setIsLoading(false);
            return { success: false, error: 'Unexpected response from server' };

        } catch (error) {
            console.error('Login error:', error);
            setIsLoading(false);

            if (error instanceof TypeError && error.message.includes('fetch')) {
                return {
                    success: false,
                    error: 'Cannot connect to server. Please ensure the backend is running.'
                };
            }

            return {
                success: false,
                error: error instanceof Error ? error.message : 'Login failed'
            };
        }
    };

    // Register function with API call
    const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
        setIsLoading(true);

        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                setIsLoading(false);
                return { success: false, error: result.error || 'Registration failed' };
            }

            if (result.success && result.user) {
                // Auto-login after registration
                setUser(result.user);
                sessionStorage.setItem('nightgames_user', JSON.stringify(result.user));
                setIsLoading(false);
                return { success: true };
            }

            setIsLoading(false);
            return { success: false, error: 'Unexpected response from server' };

        } catch (error) {
            console.error('Registration error:', error);
            setIsLoading(false);

            if (error instanceof TypeError && error.message.includes('fetch')) {
                return {
                    success: false,
                    error: 'Cannot connect to server. Please ensure the backend is running.'
                };
            }

            return {
                success: false,
                error: error instanceof Error ? error.message : 'Registration failed'
            };
        }
    };

    // Logout function
    const logout = () => {
        setUser(null);
        sessionStorage.removeItem('nightgames_user');
        localStorage.removeItem('nightgames_user');
    };

    // Update profile function (simplified - no backend update yet)
    const updateProfile = async (data: Partial<User>): Promise<{ success: boolean; error?: string }> => {
        if (!user) {
            return { success: false, error: 'User not authenticated' };
        }

        setIsLoading(true);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // For now, just update locally
        // In production, make API call to update in database
        const updatedUser = { ...user, ...data };
        setUser(updatedUser);
        sessionStorage.setItem('nightgames_user', JSON.stringify(updatedUser));
        setIsLoading(false);

        return { success: true };
    };

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

