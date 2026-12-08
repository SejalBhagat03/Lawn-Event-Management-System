import axios from 'axios';

const getBaseUrl = () => {
  let url = import.meta.env.VITE_API_URL || 'http://localhost:8080';
  
  // Remove trailing slashes
  url = url.replace(/\/+$/, '');

  // Append /api if not already there
  if (!url.endsWith('/api')) {
    url += '/api';
  }
  
  return url;
};

const api = axios.create({
  baseURL: getBaseUrl()
});

api.interceptors.request.use(
    (config) => {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            try {
                const { token } = JSON.parse(userInfo);
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            } catch (e) {
                console.error("Error parsing userInfo from localStorage", e);
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Only redirect to login if we get a confirmed 401 Unauthorized from the SERVER.
        // Skip redirection if X-Skip-Logout header is present (used for background sync)
        if (error.response && error.response.status === 401 && !error.config.headers['X-Skip-Logout']) {
            if (navigator.onLine) {
                console.warn("Unauthorized access detected while online. Logging out...");
                localStorage.removeItem('userInfo');
                window.location.href = '/login';
            } else {
                console.warn("Auth error detected while offline. Shielding session.");
            }
        }
        
        if (!error.response) {
            console.warn("Network/Offline error detected. Keeping session active.");
        }

        return Promise.reject(error);
    }
);

export default api;
