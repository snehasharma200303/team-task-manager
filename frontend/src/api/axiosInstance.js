import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Backend URI path
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Attach JWT to headers seamlessly safely
api.interceptors.request.use((config) => {
    try {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo && userInfo !== 'undefined') {
            const parsed = JSON.parse(userInfo);
            if (parsed.token) {
                config.headers.Authorization = `Bearer ${parsed.token}`;
            }
        }
    } catch (e) {
        // Silently ignore corrupted local storage here (handled deeply by AuthContext)
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Response Interceptor: Catch expired or invalid tokens globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Force clearing token ensuring security bounds are absolute
            localStorage.removeItem('userInfo');
            // Kick to login page naturally
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

export default api;
