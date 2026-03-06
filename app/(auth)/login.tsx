import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
    const login = useAuthStore((s) => s.login);

    const validate = () => {
        const newErrors: { email?: string; password?: string } = {};
        if (!email.trim()) newErrors.email = 'Username is required';
        if (!password.trim()) newErrors.password = 'Password is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validate()) return;
        setIsLoading(true);
        try {
            const user = await apiService.loginUser(email.trim(), password);
            await login(user.token, {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                username: user.username,
                image: user.image,
            });
            router.replace('/(tabs)');
        } catch (err: any) {
            const msg = err?.message ?? 'Invalid credentials. Please try again.';
            Alert.alert('Login Failed', msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <LinearGradient colors={['#0F0C29', '#302B63', '#24243E']} style={styles.gradient}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                    <View style={styles.header}>
                        <Text style={styles.logo}>📚</Text>
                        <Text style={styles.title}>CourseHub</Text>
                        <Text style={styles.subtitle}>Learn anything, anywhere</Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Welcome Back</Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Username</Text>
                            <TextInput
                                style={[styles.input, errors.email ? styles.inputError : null]}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Enter your username"
                                placeholderTextColor="#888"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                style={[styles.input, errors.password ? styles.inputError : null]}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Enter your password"
                                placeholderTextColor="#888"
                                secureTextEntry
                            />
                            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
                        </View>

                        <TouchableOpacity
                            style={[styles.button, isLoading && styles.buttonDisabled]}
                            onPress={handleLogin}
                            disabled={isLoading}
                            activeOpacity={0.8}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Sign In</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Don't have an account? </Text>
                            <Link href="/(auth)/register" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.linkText}>Register</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>

                    <Text style={styles.hint}>Register an account to get started, or use credentials from a previous session.</Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: { flex: 1 },
    container: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    header: { alignItems: 'center', marginBottom: 40 },
    logo: { fontSize: 64, marginBottom: 12 },
    title: { fontSize: 36, fontWeight: '800', color: '#fff', letterSpacing: 1 },
    subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
    card: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 24,
        padding: 28,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 10,
    },
    cardTitle: { fontSize: 22, fontWeight: '700', color: '#1a1a2e', marginBottom: 24, textAlign: 'center' },
    inputGroup: { marginBottom: 16 },
    label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: {
        borderWidth: 1.5,
        borderColor: '#e0e0e0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#1a1a2e',
        backgroundColor: '#fafafa',
    },
    inputError: { borderColor: '#e53935' },
    errorText: { color: '#e53935', fontSize: 12, marginTop: 4 },
    button: {
        backgroundColor: '#302B63',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonDisabled: { opacity: 0.6 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
    footerText: { color: '#666', fontSize: 14 },
    linkText: { color: '#302B63', fontSize: 14, fontWeight: '700' },
    hint: { textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 24 },
});
