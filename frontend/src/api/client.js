import axios from 'axios';

// Assuming PHP is running on localhost (e.g., Apache/Wamp)
const API_BASE_URL = 'http://localhost/tracker/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Important for session-based auth
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;
