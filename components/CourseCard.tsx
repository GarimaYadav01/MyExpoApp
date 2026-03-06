import { Course, useAppStore } from '@/store/useAppStore';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { memo } from 'react';
import {
    Dimensions,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CourseCardProps {
    course: Course;
}

function CourseCard({ course }: CourseCardProps) {
    const { toggleBookmark, isBookmarked } = useAppStore();
    const bookmarked = isBookmarked(course.id);

    const handleBookmark = () => {
        toggleBookmark(course.id);
    };

    const handlePress = () => {
        router.push(`/course/${course.id}`);
    };

    return (
        <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.9}>
            <Image
                source={{ uri: course.thumbnail }}
                style={styles.thumbnail}
                resizeMode="cover"
            />
            <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{course.category}</Text>
            </View>
            <TouchableOpacity style={styles.bookmarkBtn} onPress={handleBookmark} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons
                    name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={22}
                    color={bookmarked ? '#FFD700' : '#fff'}
                />
            </TouchableOpacity>

            <View style={styles.content}>
                <View style={styles.instructorRow}>
                    <Image source={{ uri: course.instructorImage }} style={styles.avatar} />
                    <Text style={styles.instructorName} numberOfLines={1}>{course.instructorName}</Text>
                </View>

                <Text style={styles.title} numberOfLines={2}>{course.title}</Text>
                <Text style={styles.description} numberOfLines={2}>{course.description}</Text>

                <View style={styles.footer}>
                    <View style={styles.ratingRow}>
                        <Ionicons name="star" size={14} color="#FFD700" />
                        <Text style={styles.ratingText}>{course.rating.toFixed(1)}</Text>
                    </View>
                    <Text style={styles.price}>${course.price}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

export default memo(CourseCard);

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 5,
        overflow: 'hidden',
        width: SCREEN_WIDTH - 32,
    },
    thumbnail: {
        width: '100%',
        height: 180,
        backgroundColor: '#f0f0f0',
    },
    categoryBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        backgroundColor: '#302B63',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    categoryText: { color: '#fff', fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
    bookmarkBtn: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.4)',
        borderRadius: 20,
        padding: 6,
    },
    content: { padding: 16 },
    instructorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    avatar: { width: 28, height: 28, borderRadius: 14, marginRight: 8, backgroundColor: '#eee' },
    instructorName: { fontSize: 13, color: '#666', fontWeight: '500', flex: 1 },
    title: { fontSize: 17, fontWeight: '700', color: '#1a1a2e', marginBottom: 6, lineHeight: 23 },
    description: { fontSize: 13, color: '#888', lineHeight: 19, marginBottom: 12 },
    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    ratingText: { fontSize: 13, fontWeight: '600', color: '#555' },
    price: { fontSize: 16, fontWeight: '800', color: '#302B63' },
});
