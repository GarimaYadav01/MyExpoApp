import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ProfileScreen() {
    const { user, logout, updateUser } = useAuthStore();
    const { bookmarks, enrolled, reset } = useAppStore();
    const [isUpdating, setIsUpdating] = useState(false);

    const handlePickImage = async () => {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
            Alert.alert('Permission Required', 'Please allow access to your photo library.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1] as [number, number],
            quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
            setIsUpdating(true);
            await updateUser({ image: result.assets[0].uri });
            setIsUpdating(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        await reset();
                        await logout();
                        router.replace('/(auth)/login');
                    },
                },
            ]
        );
    };

    const stats = [
        { label: 'Bookmarked', value: bookmarks.length, icon: 'bookmark', color: '#FFD700' },
        { label: 'Enrolled', value: enrolled.length, icon: 'school', color: '#4CAF50' },
        { label: 'In Progress', value: Math.min(enrolled.length, 3), icon: 'time', color: '#2196F3' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.heroSection}>
                    <View style={styles.avatarWrapper}>
                        <Image
                            key={user?.image}
                            source={{ uri: user?.image || 'https://i.pravatar.cc/150?img=1' }}
                            style={styles.avatar}
                            contentFit="cover"
                            transition={200}
                        />
                        <TouchableOpacity style={styles.editAvatarBtn} onPress={handlePickImage}>
                            {isUpdating ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Ionicons name="camera" size={16} color="#fff" />
                            )}
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
                    {user?.username ? <Text style={styles.username}>@{user.username}</Text> : null}
                    <Text style={styles.email}>{user?.email}</Text>
                </View>

                <View style={styles.statsGrid}>
                    {stats.map((stat) => (
                        <View key={stat.label} style={styles.statCard}>
                            <View style={[styles.statIconWrapper, { backgroundColor: `${stat.color}20` }]}>
                                <Ionicons name={stat.icon as any} size={22} color={stat.color} />
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statLabel}>{stat.label}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Account</Text>
                    <View style={styles.menuCard}>
                        <TouchableOpacity style={styles.menuItem}>
                            <Ionicons name="person-outline" size={20} color="#302B63" />
                            <Text style={styles.menuText}>Edit Profile</Text>
                            <Ionicons name="chevron-forward" size={18} color="#ccc" />
                        </TouchableOpacity>
                        <View style={styles.divider} />
                        <TouchableOpacity style={styles.menuItem}>
                            <Ionicons name="notifications-outline" size={20} color="#302B63" />
                            <Text style={styles.menuText}>Notifications</Text>
                            <Ionicons name="chevron-forward" size={18} color="#ccc" />
                        </TouchableOpacity>
                        <View style={styles.divider} />
                        <TouchableOpacity style={styles.menuItem}>
                            <Ionicons name="shield-checkmark-outline" size={20} color="#302B63" />
                            <Text style={styles.menuText}>Privacy & Security</Text>
                            <Ionicons name="chevron-forward" size={18} color="#ccc" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Learning</Text>
                    <View style={styles.menuCard}>
                        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/bookmarks')}>
                            <Ionicons name="bookmark-outline" size={20} color="#302B63" />
                            <Text style={styles.menuText}>My Bookmarks</Text>
                            <View style={styles.badgeChip}>
                                <Text style={styles.badgeCount}>{bookmarks.length}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color="#ccc" />
                        </TouchableOpacity>
                        <View style={styles.divider} />
                        <TouchableOpacity style={styles.menuItem}>
                            <Ionicons name="school-outline" size={20} color="#302B63" />
                            <Text style={styles.menuText}>My Courses</Text>
                            <View style={styles.badgeChip}>
                                <Text style={styles.badgeCount}>{enrolled.length}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color="#ccc" />
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
                    <Ionicons name="log-out-outline" size={20} color="#e53935" />
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>

                <Text style={styles.version}>CourseHub v1.0.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FF' },
    heroSection: { alignItems: 'center', paddingVertical: 32, backgroundColor: '#fff', marginBottom: 16 },
    avatarWrapper: { marginBottom: 16, position: 'relative' },
    avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#eee', borderWidth: 3, borderColor: '#302B63' },
    editAvatarBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#302B63',
        borderRadius: 16,
        padding: 6,
        borderWidth: 2,
        borderColor: '#fff',
    },
    name: { fontSize: 22, fontWeight: '800', color: '#1a1a2e', marginBottom: 2 },
    username: { fontSize: 14, fontWeight: '600', color: '#302B63', marginBottom: 2 },
    email: { fontSize: 13, color: '#aaa' },
    statsGrid: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 16 },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    statIconWrapper: { borderRadius: 12, padding: 8, marginBottom: 8 },
    statValue: { fontSize: 22, fontWeight: '800', color: '#1a1a2e' },
    statLabel: { fontSize: 11, color: '#888', textAlign: 'center', marginTop: 2 },
    section: { paddingHorizontal: 16, marginBottom: 16 },
    sectionTitle: { fontSize: 13, fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
    menuCard: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, gap: 12 },
    menuText: { flex: 1, fontSize: 15, color: '#1a1a2e', fontWeight: '500' },
    divider: { height: 1, backgroundColor: '#F5F5F5', marginLeft: 52 },
    badgeChip: { backgroundColor: '#EEF0FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
    badgeCount: { fontSize: 12, fontWeight: '700', color: '#302B63' },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginHorizontal: 16,
        borderWidth: 1.5,
        borderColor: '#e53935',
        borderRadius: 14,
        paddingVertical: 14,
        marginBottom: 8,
    },
    logoutText: { color: '#e53935', fontWeight: '700', fontSize: 15 },
    version: { textAlign: 'center', color: '#ccc', fontSize: 12, marginBottom: 24 },
});
