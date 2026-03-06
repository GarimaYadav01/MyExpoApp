import { apiService } from '@/services/api';
import { Course, useAppStore } from '@/store/useAppStore';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CourseDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [course, setCourse] = useState<Course | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const enrollScale = React.useRef(new Animated.Value(1)).current;

    const { toggleBookmark, isBookmarked, enrollCourse, isEnrolled } = useAppStore();
    const bookmarked = course ? isBookmarked(course.id) : false;
    const enrolled = course ? isEnrolled(course.id) : false;

    useEffect(() => {
        const loadCourse = async () => {
            try {
                const cached = await AsyncStorage.getItem('courses_cache');
                if (cached) {
                    const courses: Course[] = JSON.parse(cached);
                    const found = courses.find((c) => c.id === id);
                    if (found) { setCourse(found); setIsLoading(false); return; }
                }
                const [users, products] = await Promise.all([
                    apiService.getRandomUsers(20),
                    apiService.getRandomProducts(20),
                ]);
                const productIndex = products.findIndex((p) => String(p.id) === id);
                if (productIndex !== -1) {
                    const product = products[productIndex];
                    const user = users[productIndex % users.length];
                    setCourse({
                        id: String(product.id),
                        title: product.title,
                        description: product.description,
                        thumbnail: product.thumbnail,
                        instructorName: `${user.firstName} ${user.lastName}`,
                        instructorImage: user.image,
                        price: product.price,
                        rating: product.rating,
                        category: product.category,
                        stock: product.stock,
                    });
                }
            } catch { } finally {
                setIsLoading(false);
            }
        };
        loadCourse();
    }, [id]);

    const handleEnroll = async () => {
        if (!course || enrolled) return;
        Animated.sequence([
            Animated.timing(enrollScale, { toValue: 0.93, duration: 100, useNativeDriver: true }),
            Animated.timing(enrollScale, { toValue: 1, duration: 100, useNativeDriver: true }),
        ]).start();
        await enrollCourse(course.id);
    };

    const handleOpenWebView = () => {
        if (!course) return;
        router.push(`/course/webview/${course.id}`);
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#302B63" />
            </View>
        );
    }

    if (!course) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <Text style={styles.errorText}>Course not found.</Text>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text style={styles.backLink}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.imageWrapper}>
                    <Image source={{ uri: course.thumbnail }} style={styles.thumbnail} resizeMode="cover" />
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={22} color="#fff" />
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>
                    <View style={styles.categoryRow}>
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryText}>{course.category}</Text>
                        </View>
                        <View style={styles.ratingRow}>
                            <Ionicons name="star" size={16} color="#FFD700" />
                            <Text style={styles.ratingText}>{course.rating.toFixed(1)}</Text>
                        </View>
                    </View>

                    <Text style={styles.title}>{course.title}</Text>

                    <View style={styles.instructorRow}>
                        <Image source={{ uri: course.instructorImage }} style={styles.instructorAvatar} />
                        <View>
                            <Text style={styles.instructorLabel}>Instructor</Text>
                            <Text style={styles.instructorName}>{course.instructorName}</Text>
                        </View>
                    </View>

                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Ionicons name="people-outline" size={18} color="#302B63" />
                            <Text style={styles.metaText}>{course.stock * 3} students</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="time-outline" size={18} color="#302B63" />
                            <Text style={styles.metaText}>{Math.ceil(course.price / 10)}h duration</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="trending-up-outline" size={18} color="#302B63" />
                            <Text style={styles.metaText}>Beginner</Text>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>About This Course</Text>
                    <Text style={styles.description}>{course.description}</Text>

                    <TouchableOpacity style={styles.webviewBtn} onPress={handleOpenWebView} activeOpacity={0.8}>
                        <Ionicons name="globe-outline" size={18} color="#302B63" />
                        <Text style={styles.webviewBtnText}>View Course Content</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <View style={styles.ctaBar}>
                <View style={styles.priceBlock}>
                    <Text style={styles.priceLabel}>Price</Text>
                    <Text style={styles.price}>${course.price}</Text>
                </View>
                <TouchableOpacity
                    style={styles.bookmarkBtn}
                    onPress={() => toggleBookmark(course.id)}
                    activeOpacity={0.8}
                >
                    <Ionicons name={bookmarked ? 'bookmark' : 'bookmark-outline'} size={22} color={bookmarked ? '#FFD700' : '#302B63'} />
                </TouchableOpacity>
                <Animated.View style={{ transform: [{ scale: enrollScale }], flex: 1 }}>
                    <TouchableOpacity
                        style={[styles.enrollBtn, enrolled && styles.enrolledBtn]}
                        onPress={handleEnroll}
                        activeOpacity={0.85}
                        disabled={enrolled}
                    >
                        <Text style={styles.enrollText}>{enrolled ? '✓ Enrolled' : 'Enroll Now'}</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FF' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    errorText: { fontSize: 16, color: '#888', marginBottom: 12 },
    backLink: { color: '#302B63', fontWeight: '700' },
    imageWrapper: { position: 'relative' },
    thumbnail: { width: '100%', height: 260, backgroundColor: '#eee' },
    backBtn: {
        position: 'absolute',
        top: 48,
        left: 16,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        padding: 8,
    },
    content: { padding: 20 },
    categoryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    categoryBadge: { backgroundColor: '#EEF0FF', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
    categoryText: { color: '#302B63', fontWeight: '600', fontSize: 12, textTransform: 'uppercase' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    ratingText: { fontWeight: '700', color: '#555', fontSize: 14 },
    title: { fontSize: 24, fontWeight: '800', color: '#1a1a2e', marginBottom: 16, lineHeight: 32 },
    instructorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20, backgroundColor: '#fff', padding: 14, borderRadius: 14 },
    instructorAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#eee' },
    instructorLabel: { fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: '600', letterSpacing: 0.5 },
    instructorName: { fontSize: 15, fontWeight: '700', color: '#1a1a2e', marginTop: 2 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 20 },
    metaItem: { alignItems: 'center', gap: 6 },
    metaText: { fontSize: 12, fontWeight: '600', color: '#555' },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
    description: { fontSize: 15, color: '#666', lineHeight: 24, marginBottom: 20 },
    webviewBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1.5,
        borderColor: '#302B63',
        borderRadius: 14,
        paddingVertical: 14,
        marginBottom: 8,
    },
    webviewBtnText: { color: '#302B63', fontWeight: '700', fontSize: 15 },
    ctaBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    priceBlock: { marginRight: 4 },
    priceLabel: { fontSize: 11, color: '#888' },
    price: { fontSize: 20, fontWeight: '800', color: '#302B63' },
    bookmarkBtn: {
        backgroundColor: '#EEF0FF',
        borderRadius: 12,
        padding: 12,
    },
    enrollBtn: {
        backgroundColor: '#302B63',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
    },
    enrolledBtn: { backgroundColor: '#4CAF50' },
    enrollText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
