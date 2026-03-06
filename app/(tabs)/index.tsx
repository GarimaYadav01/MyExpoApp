import CourseCard from '@/components/CourseCard';
import { apiService, RandomProduct, RandomUser } from '@/services/api';
import { Course } from '@/store/useAppStore';
import { Ionicons } from '@expo/vector-icons';
import { LegendList } from '@legendapp/list';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

function buildCourses(products: RandomProduct[], users: RandomUser[]): Course[] {
  return products.map((product, index) => {
    const user = users[index % users.length];
    return {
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
    };
  });
}

export default function CatalogScreen() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      const [users, products] = await Promise.all([
        apiService.getRandomUsers(20),
        apiService.getRandomProducts(20),
      ]);
      const built = buildCourses(products, users);
      setCourses(built);
      await AsyncStorage.setItem('courses_cache', JSON.stringify(built));
    } catch {
      setError('Failed to load courses. Please try again.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      fetchData();
      return;
    }
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      try {
        setIsLoading(true);
        const [users, products] = await Promise.all([
          apiService.getRandomUsers(20),
          apiService.searchProducts(searchQuery),
        ]);
        const built = buildCourses(products, users);
        setCourses(built);
      } catch {
        setError('Search failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }, 500);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchQuery, fetchData]);

  const renderItem = useCallback(({ item }: { item: Course }) => {
    return <CourseCard course={item} />;
  }, []);

  const keyExtractor = useCallback((item: Course) => item.id, []);

  const ListHeader = useMemo(
    () => (
      <View style={styles.listHeader}>
        <Text style={styles.pageTitle}>Explore Courses</Text>
        <Text style={styles.courseCount}>{courses.length} courses available</Text>
      </View>
    ),
    [courses.length]
  );

  const ListEmpty = useMemo(() => {
    if (isLoading) return null;
    if (error) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>😕</Text>
          <Text style={styles.emptyTitle}>Oops!</Text>
          <Text style={styles.emptySubtitle}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchData()}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🔍</Text>
        <Text style={styles.emptyTitle}>No courses found</Text>
        <Text style={styles.emptySubtitle}>Try a different search term</Text>
      </View>
    );
  }, [isLoading, error, fetchData]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={18} color="#888" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search courses..."
            placeholderTextColor="#aaa"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && Platform.OS === 'android' && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color="#aaa" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isLoading && !isRefreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#302B63" />
          <Text style={styles.loadingText}>Loading courses...</Text>
        </View>
      ) : (
        <LegendList
          data={courses}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={320}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={ListEmpty}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => fetchData(true)}
              tintColor="#302B63"
              colors={['#302B63']}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#1a1a2e', height: '100%' },
  clearBtn: { padding: 4 },
  listContent: { paddingBottom: 24 },
  listHeader: { padding: 20, paddingBottom: 8 },
  pageTitle: { fontSize: 28, fontWeight: '800', color: '#1a1a2e', marginBottom: 4 },
  courseCount: { fontSize: 14, color: '#888' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 15, color: '#888' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 48, gap: 8 },
  emptyIcon: { fontSize: 48, marginBottom: 4 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
  emptySubtitle: { fontSize: 14, color: '#888', textAlign: 'center' },
  retryButton: {
    marginTop: 12,
    backgroundColor: '#302B63',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
