import axios, { AxiosError, AxiosRequestConfig } from 'axios';

const BASE_URL = 'https://api.freeapi.app';

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as AxiosRequestConfig & { _retryCount?: number };
        if (!config) return Promise.reject(error);
        config._retryCount = config._retryCount ?? 0;
        if (config._retryCount >= 2) return Promise.reject(error);
        config._retryCount += 1;
        await new Promise((res) => setTimeout(res, 1000 * config._retryCount!));
        return api(config);
    }
);

export interface RandomUser {
    id: number;
    firstName: string;
    lastName: string;
    image: string;
    email: string;
}

export interface RandomProduct {
    id: number;
    title: string;
    description: string;
    price: number;
    rating: number;
    thumbnail: string;
    category: string;
    stock: number;
}

export interface AuthUser {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    token: string;
    image: string;
}

export const apiService = {

    async loginUser(username: string, password: string): Promise<AuthUser> {
        try {
            const response = await api.post('/api/v1/users/login', { username, password });
            const { user, accessToken } = response.data.data;
            return {
                id: user._id ?? user.id ?? 0,
                firstName: user.firstName ?? user.username ?? '',
                lastName: user.lastName ?? '',
                email: user.email ?? '',
                username: user.username ?? username,
                token: accessToken,
                image: user.avatar ?? `https://i.pravatar.cc/150?u=${user.username}`,
            };
        } catch (err: any) {
            const msg = err?.response?.data?.message ?? 'Invalid username or password';
            throw new Error(msg);
        }
    },

    async registerUser(
        firstName: string,
        lastName: string,
        username: string,
        email: string,
        password: string
    ): Promise<AuthUser> {
        try {
            await api.post('/api/v1/users/register', {
                email,
                username,
                password,
                role: 'USER',
            });
        } catch (err: any) {
            const msg = err?.response?.data?.message ?? 'Could not create account. Please try again.';
            throw new Error(msg);
        }

        const loggedIn = await apiService.loginUser(username, password);

        return {
            ...loggedIn,
            firstName: firstName || loggedIn.firstName,
            lastName: lastName || loggedIn.lastName,
        };
    },

    async validateToken(token: string): Promise<boolean> {
        return typeof token === 'string' && token.length > 0;
    },

    async getRandomUsers(limit = 20): Promise<RandomUser[]> {
        const response = await api.get(`/api/v1/public/randomusers?limit=${limit}`);
        const users = response.data.data.data;
        return users.map((u: any) => ({
            id: u.id,
            firstName: u.name.first,
            lastName: u.name.last,
            image: u.picture.medium,
            email: u.email,
        }));
    },

    async getRandomProducts(limit = 20): Promise<RandomProduct[]> {
        const response = await api.get(`/api/v1/public/randomproducts?limit=${limit}`);
        const products = response.data.data.data;
        return products.map((p: any) => ({
            id: p.id,
            title: p.title,
            description: p.description,
            price: p.price,
            rating: p.rating,
            thumbnail: p.thumbnail,
            category: p.category,
            stock: p.stock ?? 0,
        }));
    },

    async searchProducts(query: string): Promise<RandomProduct[]> {
        const response = await api.get(
            `/api/v1/public/randomproducts?query=${encodeURIComponent(query)}&limit=20`
        );
        const products = response.data.data.data;
        return products.map((p: any) => ({
            id: p.id,
            title: p.title,
            description: p.description,
            price: p.price,
            rating: p.rating,
            thumbnail: p.thumbnail,
            category: p.category,
            stock: p.stock ?? 0,
        }));
    },
};

export default api;
