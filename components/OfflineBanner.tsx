import { useAppStore } from '@/store/useAppStore';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function OfflineBanner() {
    const isOffline = useAppStore((s) => s.isOffline);
    const insets = useSafeAreaInsets();

    if (!isOffline) return null;

    return (
        <View style={[styles.banner, { paddingTop: insets.top + 6 }]}>
            <Text style={styles.text}>⚠️  No Internet Connection</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        backgroundColor: '#FF6B35',
        paddingBottom: 8,
        paddingHorizontal: 16,
        alignItems: 'center',
        zIndex: 999,
    },
    text: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 13,
    },
});
