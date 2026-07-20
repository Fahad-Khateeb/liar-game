import AsyncStorage from '@react-native-async-storage/async-storage';
import io, { Socket } from 'socket.io-client';

const BACKEND_URL = 'http://192.168.1.159:3000';

// ============ Socket.io ============
let socket: Socket | null = null;

export const getSocket = (): Socket | null => socket;

export const connectSocket = async () => {
  const token = await getAuthToken();
  if (!token) return null;
  
  if (socket?.connected) {
    console.log('✅ Socket already connected:', socket.id);
    return socket;
  }
  
  console.log('🔄 Creating new socket connection...');
  socket = io(BACKEND_URL, {
    transports: ['websocket'],
    timeout: 10000,
    reconnection: true,
    autoConnect: true
  });
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// ============ Token Management ============
export const setAuthToken = (token: string) => AsyncStorage.setItem('authToken', token);
export const getAuthToken = (): Promise<string | null> => AsyncStorage.getItem('authToken');
export const removeAuthToken = () => AsyncStorage.removeItem('authToken');

// ============ API Client ============
export const apiRequest = async (endpoint: string, method: string, body?: any) => {
  const token = await getAuthToken();
  const headers: any = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  const response = await fetch(`${BACKEND_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
};

// ============ Auth ============
export const register = (username: string, password: string) =>
  apiRequest('/api/auth/register', 'POST', { username, password });

export const login = (username: string, password: string) =>
  apiRequest('/api/auth/login', 'POST', { username, password });

export const getMe = () => apiRequest('/api/auth/me', 'GET');

// ============ Topics ============
export const getTopics = () => apiRequest('/api/topics', 'GET');

// ============ Selected Topic ============
export const setSelectedTopic = (topic: any) =>
  AsyncStorage.setItem('selectedTopic', JSON.stringify(topic));

export const getSelectedTopic = async (): Promise<any | null> => {
  const topic = await AsyncStorage.getItem('selectedTopic');
  return topic ? JSON.parse(topic) : null;
};

export const clearSelectedTopic = () => AsyncStorage.removeItem('selectedTopic');