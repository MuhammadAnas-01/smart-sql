import axios, { AxiosResponse } from 'axios';
import { User, Conversation, AuthResponse, ApiResponse, ForgotPasswordResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout');
      error.message = 'Request timeout. Please try again.';
    } else if (error.code === 'ERR_NETWORK') {
      console.error('Network error');
      error.message = 'Network error. Please check your connection and try again.';
    } else if (error.response?.status === 401) {
      console.error('Authentication failed - redirecting to login');
      localStorage.removeItem('token');
      window.location.href = '/login';
    } else if (error.response?.status === 408) {
      error.message = 'Request timeout. The server took too long to respond.';
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { email: string; password: string; name: string }): Promise<AxiosResponse<AuthResponse>> =>
    api.post('/auth/register', data),
  
  login: (data: { email: string; password: string }): Promise<AxiosResponse<AuthResponse>> =>
    api.post('/auth/login', data),
  
  forgotPassword: (email: string): Promise<AxiosResponse<ForgotPasswordResponse>> =>
    api.post('/auth/forgot-password', { email }),
  
  resetPassword: (data: { token: string; password: string }): Promise<AxiosResponse<ApiResponse>> =>
    api.post('/auth/reset-password', data),
  
  verifyEmail: (token: string): Promise<AxiosResponse<ApiResponse>> =>
    api.get(`/auth/verify-email?token=${token}`),
  
  getMe: (): Promise<AxiosResponse<{ user: User }>> =>
    api.get('/auth/me'),
  
  logout: (): Promise<AxiosResponse<ApiResponse>> =>
    api.post('/auth/logout'),
};

// Conversations API
export const conversationAPI = {
  getConversations: (): Promise<AxiosResponse<{ conversations: Conversation[] }>> =>
    api.get('/conversations'),
  
  getConversation: (id: string): Promise<AxiosResponse<{ conversation: Conversation }>> =>
    api.get(`/conversations/${id}`),
  
  createConversation: (data: { title: string; type: string; connectionConfig: any }): Promise<AxiosResponse<{ conversation: Conversation }>> =>
    api.post('/conversations', data),
  
  uploadFile: (formData: FormData): Promise<AxiosResponse<{ conversation: Conversation }>> =>
    api.post('/conversations/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000 // 2 minute timeout for file uploads
    }),
  
  sendMessage: (id: string, content: string): Promise<AxiosResponse<{ message: string; sqlQuery?: string; explanation?: string; chartConfig?: any }>> =>
    api.post(`/conversations/${id}/messages`, { content }),
  
  deleteConversation: (id: string): Promise<AxiosResponse<ApiResponse>> =>
    api.delete(`/conversations/${id}`),
};

// Database API
export const databaseAPI = {
  testPostgres: (config: any): Promise<AxiosResponse<ApiResponse>> =>
    api.post('/database/test-postgres', config),
  
  testMongoDB: (config: any): Promise<AxiosResponse<ApiResponse>> =>
    api.post('/database/test-mongodb', config),
  
  getPostgresSchema: (config: any): Promise<AxiosResponse<{ schema: any }>> =>
    api.post('/database/postgres-schema', config),
  
  getMongoDBSchema: (config: any): Promise<AxiosResponse<{ schema: any }>> =>
    api.post('/database/mongodb-schema', config),
  
  executePostgres: (config: any, query: string): Promise<AxiosResponse<ApiResponse>> =>
    api.post('/database/execute-postgres', { ...config, query }),
  
  executeMongoDB: (config: any, query: string): Promise<AxiosResponse<ApiResponse>> =>
    api.post('/database/execute-mongodb', { ...config, query }),
};

// Users API
export const userAPI = {
  getProfile: (): Promise<AxiosResponse<{ user: User }>> =>
    api.get('/users/profile'),
  
  updateProfile: (data: { name?: string; email?: string }): Promise<AxiosResponse<{ user: User }>> =>
    api.put('/users/profile', data),
  
  changePassword: (data: { currentPassword: string; newPassword: string }): Promise<AxiosResponse<ApiResponse>> =>
    api.put('/users/change-password', data),
  
  updatePreferences: (data: { theme?: string; language?: string }): Promise<AxiosResponse<{ user: User }>> =>
    api.put('/users/preferences', data),
  
  deleteAccount: (password: string): Promise<AxiosResponse<ApiResponse>> =>
    api.delete('/users/account', { data: { password } }),
  
  getStats: (): Promise<AxiosResponse<any>> =>
    api.get('/users/stats'),
};

export default api;
