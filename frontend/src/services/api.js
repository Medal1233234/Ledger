import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Centralized Axios instance. All requests to the backend go through
// this single client so headers, base URL, and error shape stay
// consistent across the app.
const api = axios.create({
  baseURL: `${baseURL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('todo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error responses and handle expired/invalid sessions in one place.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token missing/invalid/expired — clear local session so the
      // ProtectedRoute redirects to /login on next render.
      localStorage.removeItem('todo_token');
      localStorage.removeItem('todo_user');
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject(new Error(message));
  }
);

// ---- Auth ----
export const signupRequest = (payload) => api.post('/auth/signup', payload).then((res) => res.data);
export const loginRequest = (payload) => api.post('/auth/login', payload).then((res) => res.data);
export const getMeRequest = () => api.get('/auth/me').then((res) => res.data);

// ---- Tasks ----
export const getTasksRequest = () => api.get('/tasks').then((res) => res.data);
export const createTaskRequest = (payload) => api.post('/tasks', payload).then((res) => res.data);
export const updateTaskRequest = (id, payload) => api.put(`/tasks/${id}`, payload).then((res) => res.data);
export const patchTaskRequest = (id, payload) => api.patch(`/tasks/${id}`, payload).then((res) => res.data);
export const deleteTaskRequest = (id) => api.delete(`/tasks/${id}`).then((res) => res.data);

export default api;
