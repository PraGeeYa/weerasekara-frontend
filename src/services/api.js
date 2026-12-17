import axios from 'axios';

const isProduction = import.meta.env.MODE === 'production';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    || (isProduction ? 'https://weerasekara-backend.vercel.app/api' : 'http://localhost:5000/api'),
});

// Send the login token (and email for the activity log) with every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (email) config.headers['user-email'] = email;
  return config;
});

// If the session expired, clear it so the user can log in again.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && localStorage.getItem('token')) {
      ['token', 'email', 'userRole', 'user'].forEach((k) => localStorage.removeItem(k));
      window.dispatchEvent(new Event('auth-changed'));
    }
    return Promise.reject(error);
  }
);

export default api;
