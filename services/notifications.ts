import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * In Expo Go (SDK 53+), expo-notifications' push / remote notification
 * support has been removed. Importing the module at the top level causes an
 * immediate crash because the module itself throws on load.
 *
 * Fix: detect Expo Go first, then lazily require the module ONLY when we're
 * NOT in Expo Go. All exported functions are no-ops inside Expo Go.
 */

const IS_EXPO_GO =
    Constants.executionEnvironment === 'storeClient' ||
    // SDK 53+ uses 'expo-go' as the execution environment string
    (Constants.executionEnvironment as string) === 'expo-go';

// Lazily load the Notifications module only outside of Expo Go
function getNotifications() {
    if (IS_EXPO_GO) return null;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-notifications') as typeof import('expo-notifications');
}

// Set the notification handler immediately (only outside Expo Go)
if (!IS_EXPO_GO) {
    const Notifications = getNotifications()!;
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowAlert: true,
            shouldShowBanner: true,
            shouldShowList: true,
        }),
    });
}

export async function requestNotificationPermissions(): Promise<boolean> {
    const Notifications = getNotifications();
    if (!Notifications) return false;

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
        });
    }
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }
    return finalStatus === 'granted';
}

export async function showBookmarkMilestoneNotification(): Promise<void> {
    const Notifications = getNotifications();
    if (!Notifications) return;
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: '🎉 5 Courses Bookmarked!',
                body: "You've bookmarked 5 courses. Time to start learning!",
                sound: true,
            },
            trigger: null,
        });
    } catch { }
}

export async function scheduleInactivityReminder(): Promise<string | null> {
    const Notifications = getNotifications();
    if (!Notifications) return null;
    try {
        await Notifications.cancelAllScheduledNotificationsAsync();
        const id = await Notifications.scheduleNotificationAsync({
            content: {
                title: '📚 Miss learning?',
                body: "You haven't opened the app in 24 hours. Your courses are waiting!",
                sound: true,
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: 24 * 60 * 60,
                repeats: false,
            },
        });
        return id;
    } catch {
        return null;
    }
}

export async function cancelInactivityReminder(): Promise<void> {
    const Notifications = getNotifications();
    if (!Notifications) return;
    try {
        await Notifications.cancelAllScheduledNotificationsAsync();
    } catch { }
}
