import axios from 'axios';

// PHP backend on WAMP
const API_BASE_URL = 'http://localhost/tracker/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Send session cookies
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Attach JWT to every request ───────────────────────────────────────────────
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ── Handle 401 Unauthorized globally ─────────────────────────────────────────
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_user');
            // Only redirect if not already on a public page
            if (!window.location.pathname.includes('/login') &&
                !window.location.pathname.includes('/register') &&
                !window.location.pathname.includes('/welcome')) {
                window.location.href = '/tracker/app/';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
