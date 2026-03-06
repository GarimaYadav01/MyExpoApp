import CourseCard from '@/components/CourseCard';
import { Course, useAppStore } from '@/store/useAppStore';
import { Ionicons } from '@expo/vector-icons';
import { LegendList } from '@legendapp/list';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function BookmarksScreen() {
    const { bookmarks, enrolled } = useAppStore();

    const [allCourses, setAllCourses] = React.useState<Course[]>([]);

    React.useEffect(() => {
        const loadCoursesCache = async () => {
            try {
                const cached = await AsyncStorage.getItem('courses_cache');
                if (cached) setAllCourses(JSON.parse(cached));
            } catch { }
        };
        loadCoursesCache();
    }, []);

    const bookmarkedCourses = useMemo(() => {
        return allCourses.filter((c) => bookmarks.includes(c.id));
    }, [allCourses, bookmarks]);

    const renderItem = useCallback(({ item }: { item: Course }) => {
        return <CourseCard course={item} />;
    }, []);

    const keyExtractor = useCallback((item: Course) => item.id, []);

    const ListEmpty = (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔖</Text>
            <Text style={styles.emptyTitle}>No bookmarks yet</Text>
            <Text style={styles.emptySubtitle}>Bookmark courses to save them for later</Text>
            <TouchableOpacity style={styles.browseButton} onPress={() => router.push('/(tabs)')}>
                <Text style={styles.browseText}>Browse Courses</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>My Bookmarks</Text>
                <View style={styles.statBadge}>
                    <Ionicons name="bookmark" size={14} color="#302B63" />
                    <Text style={styles.statText}>{bookmarks.length}</Text>
                </View>
            </View>

            <Text style={styles.enrolledInfo}>
                {enrolled.length} course{enrolled.length !== 1 ? 's' : ''} enrolled
            </Text>

            <LegendList
                data={bookmarkedCourses}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                estimatedItemSize={320}
                ListEmptyComponent={ListEmpty}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FF' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 4,
    },
    title: { fontSize: 28, fontWeight: '800', color: '#1a1a2e' },
    statBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EEF0FF',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        gap: 4,
    },
    statText: { fontSize: 14, fontWeight: '700', color: '#302B63' },
    enrolledInfo: { fontSize: 13, color: '#888', paddingHorizontal: 20, marginBottom: 12 },
    listContent: { paddingBottom: 24 },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 48, gap: 8, marginTop: 80 },
    emptyIcon: { fontSize: 56, marginBottom: 8 },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
    emptySubtitle: { fontSize: 14, color: '#888', textAlign: 'center' },
    browseButton: {
        marginTop: 16,
        backgroundColor: '#302B63',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 12,
    },
    browseText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
