import api from './api';
import Cookies from 'js-cookie';

export const authService = {
    login: async (username: string, password: string): Promise<{ token: string }> => {
        const response = await api.post('/auth/login', { username, password });
        return response.data;
    },

    getMe: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },

    logout: () => {
        Cookies.remove('token');
        window.location.href = '/login';
    }
};

