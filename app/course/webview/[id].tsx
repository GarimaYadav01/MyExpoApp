import { Course, useAppStore } from '@/store/useAppStore';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

function buildHTML(course: Course): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${course.title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f6ff; color: #1a1a2e; min-height: 100vh; }
    .hero { background: linear-gradient(135deg, #0F0C29, #302B63, #24243E); padding: 36px 24px; color: white; }
    .hero img { width: 100%; border-radius: 16px; margin-bottom: 20px; object-fit: cover; max-height: 200px; }
    .category { display: inline-block; background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
    h1 { font-size: 22px; font-weight: 800; line-height: 1.3; margin-bottom: 8px; }
    .meta { font-size: 14px; opacity: 0.8; }
    .section { background: white; border-radius: 16px; margin: 16px; padding: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
    .section h2 { font-size: 17px; font-weight: 700; margin-bottom: 12px; color: #302B63; }
    p { font-size: 15px; line-height: 1.7; color: #555; }
    .instructor { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
    .instructor img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 2px solid #302B63; }
    .instructor-info strong { display: block; font-size: 15px; }
    .instructor-info small { color: #888; font-size: 13px; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .stat { text-align: center; padding: 14px; background: #f4f6ff; border-radius: 12px; }
    .stat .val { font-size: 20px; font-weight: 800; color: #302B63; }
    .stat .lbl { font-size: 11px; color: #888; text-transform: uppercase; font-weight: 600; margin-top: 4px; }
    .modules li { padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-size: 15px; display: flex; align-items: center; gap: 8px; }
    .modules li:last-child { border-bottom: none; }
    .mode-badge { background: #302B63; color: white; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
    .enroll-bar { margin: 16px; }
    .enroll-btn { background: linear-gradient(135deg, #302B63, #24243E); color: white; border: none; padding: 16px; border-radius: 14px; width: 100%; font-size: 16px; font-weight: 700; cursor: pointer; }
    .enroll-btn:active { opacity: 0.85; }
  </style>
</head>
<body>
  <div class="hero">
    <img src="${course.thumbnail}" alt="${course.title}" />
    <div class="category">${course.category}</div>
    <h1>${course.title}</h1>
    <div class="meta">⭐ ${course.rating.toFixed(1)} · $${course.price}</div>
  </div>

  <div class="section">
    <h2>Instructor</h2>
    <div class="instructor">
      <img src="${course.instructorImage}" alt="${course.instructorName}" />
      <div class="instructor-info">
        <strong>${course.instructorName}</strong>
        <small>Expert Instructor</small>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>About This Course</h2>
    <p>${course.description}</p>
  </div>

  <div class="section">
    <h2>Course Statistics</h2>
    <div class="stats">
      <div class="stat"><div class="val">${Math.ceil(course.price / 10)}</div><div class="lbl">Hours</div></div>
      <div class="stat"><div class="val">${course.stock * 3}</div><div class="lbl">Students</div></div>
      <div class="stat"><div class="val">${Math.ceil(course.rating * 10)}</div><div class="lbl">Lessons</div></div>
    </div>
  </div>

  <div class="section">
    <h2>What You'll Learn</h2>
    <ul class="modules">
      <li>📌 Introduction to ${course.category}</li>
      <li>📌 Core Concepts & Fundamentals</li>
      <li>📌 Hands-on Practice Projects</li>
      <li>📌 Advanced Techniques</li>
      <li>📌 Final Project & Assessment</li>
    </ul>
  </div>

  <div class="enroll-bar">
    <button class="enroll-btn" onclick="notifyNative()">Enroll Now – $${course.price}</button>
  </div>

  <script>
    function notifyNative() {
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ action: 'enroll', courseId: '${course.id}' }));
    }
  </script>
</body>
</html>`;
}

export default function CourseWebViewScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [course, setCourse] = useState<Course | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [webViewLoading, setWebViewLoading] = useState(true);
    const [webViewError, setWebViewError] = useState(false);
    const { enrollCourse } = useAppStore();

    React.useEffect(() => {
        const loadCourse = async () => {
            const cached = await AsyncStorage.getItem('courses_cache');
            if (cached) {
                const courses: Course[] = JSON.parse(cached);
                const found = courses.find((c) => c.id === id);
                if (found) { setCourse(found); setIsLoading(false); return; }
            }
            setIsLoading(false);
        };
        loadCourse();
    }, [id]);

    const onMessage = async (event: WebViewMessageEvent) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.action === 'enroll' && data.courseId) {
                await enrollCourse(data.courseId);
            }
        } catch { }
    };

    if (isLoading || !course) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#302B63" />
            </SafeAreaView>
        );
    }

    const htmlContent = buildHTML(course);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#1a1a2e" />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>{course.title}</Text>
                <View style={styles.headerRight} />
            </View>

            {webViewError ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorIcon}>🌐</Text>
                    <Text style={styles.errorTitle}>Failed to Load Content</Text>
                    <Text style={styles.errorSubtitle}>Please check your connection and try again.</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={() => setWebViewError(false)}>
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.webviewContainer}>
                    {webViewLoading && (
                        <View style={styles.webviewLoader}>
                            <ActivityIndicator size="large" color="#302B63" />
                            <Text style={styles.loadingText}>Loading course content...</Text>
                        </View>
                    )}
                    <WebView
                        source={{ html: htmlContent }}
                        style={styles.webview}
                        onLoadStart={() => setWebViewLoading(true)}
                        onLoadEnd={() => setWebViewLoading(false)}
                        onError={() => { setWebViewLoading(false); setWebViewError(true); }}
                        onMessage={onMessage}
                        originWhitelist={['*']}
                        javaScriptEnabled
                        domStorageEnabled
                    />
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backBtn: { padding: 4 },
    headerTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginHorizontal: 12 },
    headerRight: { width: 30 },
    webviewContainer: { flex: 1 },
    webview: { flex: 1 },
    webviewLoader: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', zIndex: 10, gap: 12 },
    loadingText: { fontSize: 14, color: '#888' },
    errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 8 },
    errorIcon: { fontSize: 56, marginBottom: 8 },
    errorTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
    errorSubtitle: { fontSize: 14, color: '#888', textAlign: 'center' },
    retryBtn: { marginTop: 16, backgroundColor: '#302B63', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12 },
    retryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
