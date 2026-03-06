import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';

export interface AuthUserData {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    image: string;
}

interface AuthState {
    token: string | null;
    user: AuthUserData | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (token: string, user: AuthUserData) => Promise<void>;
    logout: () => Promise<void>;
    restoreSession: () => Promise<void>;
    updateUser: (updates: Partial<AuthUserData>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    token: null,
    user: null,
    isLoading: true,
    isAuthenticated: false,

    login: async (token, user) => {
        await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
        await SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(user));
        set({ token, user, isAuthenticated: true });
    },

    logout: async () => {
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
        await SecureStore.deleteItemAsync(AUTH_USER_KEY);
        set({ token: null, user: null, isAuthenticated: false });
    },

    restoreSession: async () => {
        try {
            const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
            const userStr = await SecureStore.getItemAsync(AUTH_USER_KEY);
            if (token && userStr) {
                const user: AuthUserData = JSON.parse(userStr);
                set({ token, user, isAuthenticated: true, isLoading: false });
            } else {
                set({ isLoading: false });
            }
        } catch {
            set({ isLoading: false });
        }
    },

    updateUser: async (updates) => {
        const current = get().user;
        if (!current) return;
        const updated = { ...current, ...updates };
        await SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(updated));
        set({ user: updated });
    },
}));
