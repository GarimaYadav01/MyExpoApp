import { showBookmarkMilestoneNotification } from '@/services/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const BOOKMARKS_KEY = 'course_bookmarks';
const ENROLLED_KEY = 'enrolled_courses';
const LAST_OPENED_KEY = 'last_opened_timestamp';
const PREFERENCES_KEY = 'user_preferences';

export interface Course {
    id: string;
    title: string;
    description: string;
    thumbnail: string;
    instructorName: string;
    instructorImage: string;
    price: number;
    rating: number;
    category: string;
    stock: number;
}

export interface UserPreferences {
    darkMode: boolean;
    notificationsEnabled: boolean;
}

interface AppState {
    bookmarks: string[];
    enrolled: string[];
    preferences: UserPreferences;
    isOffline: boolean;
    isHydrated: boolean;
    setOffline: (offline: boolean) => void;
    toggleBookmark: (courseId: string) => Promise<void>;
    isBookmarked: (courseId: string) => boolean;
    enrollCourse: (courseId: string) => Promise<void>;
    isEnrolled: (courseId: string) => boolean;
    updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
    updateLastOpened: () => Promise<void>;
    getLastOpened: () => Promise<number | null>;
    hydrate: () => Promise<void>;
    reset: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
    bookmarks: [],
    enrolled: [],
    preferences: { darkMode: false, notificationsEnabled: true },
    isOffline: false,
    isHydrated: false,

    setOffline: (offline) => set({ isOffline: offline }),

    toggleBookmark: async (courseId) => {
        const current = get().bookmarks;
        const isAlreadyBookmarked = current.includes(courseId);
        let updated: string[];

        if (isAlreadyBookmarked) {
            updated = current.filter((id) => id !== courseId);
        } else {
            updated = [...current, courseId];
            if (updated.length === 5) {
                await showBookmarkMilestoneNotification();
            }
        }

        set({ bookmarks: updated });
        await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
    },

    isBookmarked: (courseId) => get().bookmarks.includes(courseId),

    enrollCourse: async (courseId) => {
        const current = get().enrolled;
        if (current.includes(courseId)) return;
        const updated = [...current, courseId];
        set({ enrolled: updated });
        await AsyncStorage.setItem(ENROLLED_KEY, JSON.stringify(updated));
    },

    isEnrolled: (courseId) => get().enrolled.includes(courseId),

    updatePreferences: async (prefs) => {
        const current = get().preferences;
        const updated = { ...current, ...prefs };
        set({ preferences: updated });
        await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(updated));
    },

    updateLastOpened: async () => {
        await AsyncStorage.setItem(LAST_OPENED_KEY, String(Date.now()));
    },

    getLastOpened: async () => {
        const val = await AsyncStorage.getItem(LAST_OPENED_KEY);
        return val ? parseInt(val, 10) : null;
    },

    hydrate: async () => {
        try {
            const [bookmarksRaw, enrolledRaw, preferencesRaw] = await Promise.all([
                AsyncStorage.getItem(BOOKMARKS_KEY),
                AsyncStorage.getItem(ENROLLED_KEY),
                AsyncStorage.getItem(PREFERENCES_KEY),
            ]);

            const bookmarks = bookmarksRaw ? JSON.parse(bookmarksRaw) : [];
            const enrolled = enrolledRaw ? JSON.parse(enrolledRaw) : [];
            const preferences = preferencesRaw
                ? JSON.parse(preferencesRaw)
                : { darkMode: false, notificationsEnabled: true };

            set({ bookmarks, enrolled, preferences, isHydrated: true });
        } catch {
            set({ isHydrated: true });
        }
    },

    reset: async () => {
        await Promise.all([
            AsyncStorage.removeItem(BOOKMARKS_KEY),
            AsyncStorage.removeItem(ENROLLED_KEY),
            AsyncStorage.removeItem(PREFERENCES_KEY),
        ]);
        set({ bookmarks: [], enrolled: [], preferences: { darkMode: false, notificationsEnabled: true } });
    },
}));
