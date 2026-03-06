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

export default function RegisterScreen() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const login = useAuthStore((s) => s.login);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!firstName.trim()) newErrors.firstName = 'First name is required';
        if (!lastName.trim()) newErrors.lastName = 'Last name is required';
        if (!username.trim()) newErrors.username = 'Username is required';
        if (username.trim().includes(' ')) newErrors.username = 'Username cannot contain spaces';
        if (!email.trim()) newErrors.email = 'Email is required';
        if (!password.trim() || password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validate()) return;
        setIsLoading(true);
        try {
            const user = await apiService.registerUser(firstName, lastName, username, email, password);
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
            // Surface the real API error message (e.g. "User with email or username already exists")
            const msg = err?.message ?? 'Could not create account. Please try again.';
            Alert.alert('Registration Failed', msg);
        } finally {
            setIsLoading(false);
        }
    };

    const field = (
        label: string,
        value: string,
        setter: (v: string) => void,
        key: string,
        opts?: { secure?: boolean; autoCapitalize?: 'none' | 'sentences' | 'words'; placeholder?: string }
    ) => (
        <View style={styles.inputGroup}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={[styles.input, errors[key] ? styles.inputError : null]}
                value={value}
                onChangeText={setter}
                placeholder={opts?.placeholder ?? `Enter ${label.toLowerCase()}`}
                placeholderTextColor="#888"
                secureTextEntry={opts?.secure}
                autoCapitalize={opts?.autoCapitalize ?? 'words'}
                autoCorrect={false}
            />
            {errors[key] ? <Text style={styles.errorText}>{errors[key]}</Text> : null}
        </View>
    );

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
                        <Text style={styles.subtitle}>Start your learning journey</Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Create Account</Text>

                        <View style={styles.nameRow}>
                            <View style={[styles.inputGroup, { flex: 1 }]}>
                                <Text style={styles.label}>First Name</Text>
                                <TextInput
                                    style={[styles.input, errors.firstName ? styles.inputError : null]}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder="First"
                                    placeholderTextColor="#888"
                                    autoCapitalize="words"
                                    autoCorrect={false}
                                />
                                {errors.firstName ? <Text style={styles.errorText}>{errors.firstName}</Text> : null}
                            </View>
                            <View style={[styles.inputGroup, { flex: 1 }]}>
                                <Text style={styles.label}>Last Name</Text>
                                <TextInput
                                    style={[styles.input, errors.lastName ? styles.inputError : null]}
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder="Last"
                                    placeholderTextColor="#888"
                                    autoCapitalize="words"
                                    autoCorrect={false}
                                />
                                {errors.lastName ? <Text style={styles.errorText}>{errors.lastName}</Text> : null}
                            </View>
                        </View>

                        {field('Username', username, setUsername, 'username', {
                            autoCapitalize: 'none',
                            placeholder: 'Choose a username',
                        })}
                        {field('Email', email, setEmail, 'email', { autoCapitalize: 'none' })}
                        {field('Password', password, setPassword, 'password', {
                            secure: true,
                            autoCapitalize: 'none',
                        })}

                        <TouchableOpacity
                            style={[styles.button, isLoading && styles.buttonDisabled]}
                            onPress={handleRegister}
                            disabled={isLoading}
                            activeOpacity={0.8}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Create Account</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already have an account? </Text>
                            <Link href="/(auth)/login" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.linkText}>Sign In</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: { flex: 1 },
    container: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    header: { alignItems: 'center', marginBottom: 32 },
    logo: { fontSize: 56, marginBottom: 10 },
    title: { fontSize: 34, fontWeight: '800', color: '#fff', letterSpacing: 1 },
    subtitle: { fontSize: 15, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
    card: {
        backgroundColor: 'rgba(255,255,255,0.96)',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 10,
    },
    cardTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a2e', marginBottom: 20, textAlign: 'center' },
    nameRow: { flexDirection: 'row', gap: 10 },
    inputGroup: { marginBottom: 14 },
    label: { fontSize: 12, fontWeight: '600', color: '#555', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.4 },
    input: {
        borderWidth: 1.5,
        borderColor: '#e0e0e0',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: '#1a1a2e',
        backgroundColor: '#fafafa',
    },
    inputError: { borderColor: '#e53935' },
    errorText: { color: '#e53935', fontSize: 11, marginTop: 3 },
    button: {
        backgroundColor: '#302B63',
        borderRadius: 12,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 6,
    },
    buttonDisabled: { opacity: 0.6 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
    footerText: { color: '#666', fontSize: 14 },
    linkText: { color: '#302B63', fontSize: 14, fontWeight: '700' },
});
