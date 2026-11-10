import AsyncStorage from '@react-native-async-storage/async-storage';
import io, { Socket } from 'socket.io-client';
import { BACKEND_URL as ENV_BACKEND_URL } from '@env';

// ✅ Use env variable, fallback for development
const BACKEND_URL = ENV_BACKEND_URL || 'http://localhost:3000';

// ============ Socket.io ============
let socket: Socket | null = null;
let isConnecting = false;
let connectionAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 3;

export const getSocket = (): Socket | null => socket;

export const connectSocket = async (): Promise<Socket | null> => {
  if (isConnecting) {
    console.log('⏳ Socket connection already in progress...');
    return new Promise((resolve) => {
      const checkConnection = setInterval(() => {
        if (socket?.connected) {
          clearInterval(checkConnection);
          resolve(socket);
        }
      }, 100);
    });
  }

  const token = await getAuthToken();
  if (!token) {
    console.log('❌ No token, cannot connect socket');
    return null;
  }
  
  if (socket?.connected) {
    console.log('✅ Socket already connected');
    return socket;
  }
  
  if (connectionAttempts >= MAX_RECONNECT_ATTEMPTS) {
    console.log('❌ Max reconnection attempts reached');
    return null;
  }
  
  isConnecting = true;
  connectionAttempts++;
  console.log(`🔄 Connecting socket (attempt ${connectionAttempts})...`);
  
  socket = io(BACKEND_URL, {
    transports: ['websocket'],
    timeout: 10000,
    reconnection: true,
    reconnectionAttempts: 3,
    autoConnect: true,
    auth: { token },
    query: { token }
  });
  
  socket.on('connect', () => {
    console.log('✅ Socket connected');
    isConnecting = false;
    connectionAttempts = 0;
  });
  
  socket.on('connect_error', (error) => {
    console.log('❌ Socket connect error:', error.message);
    isConnecting = false;
  });
  
  socket.on('disconnect', (reason) => {
    console.log('🔴 Socket disconnected:', reason);
    isConnecting = false;
  });
  
  socket.on('auth_error', (error) => {
    console.log('❌ Socket auth error:', error);
  });
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    isConnecting = false;
  }
};

// ============ Auth Token ============
export const setAuthToken = (token: string) => {
  console.log('💾 Saving token:', token);  // ✅ Add this
  return AsyncStorage.setItem('authToken', token);
};

export const getAuthToken = async (): Promise<string | null> => {
  const token = await AsyncStorage.getItem('authToken');
  console.log('🔑 Retrieved token:', token ? 'Exists' : 'Missing');
  return token;
};

export const removeAuthToken = () => {
  return AsyncStorage.removeItem('authToken');
};

// ============ API Client ============
export const apiRequest = async (endpoint: string, method: string, body?: any) => {
  const token = await getAuthToken();
  console.log('📤 API Request to:', endpoint);
  console.log('📤 Token length:', token?.length || 0);
  console.log('📤 Token first 20 chars:', token?.substring(0, 20) || 'No token');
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
export const register = async (username: string, password: string) => {
  return apiRequest('/api/auth/register', 'POST', { username, password });
};

export const login = async (username: string, password: string) => {
  console.log('📤 Login request to:', `${BACKEND_URL}/api/auth/login`);
  console.log('📤 Username:', username);
  console.log('📤 Password length:', password?.length);
  
  const response = await apiRequest('/api/auth/login', 'POST', { username, password });
  console.log('📥 Login response:', response);
  
  return response;
};
export const getMe = async () => {
  const userId = await AsyncStorage.getItem('userId');
  if (!userId) throw new Error('Not logged in');
  return apiRequest('/api/auth/me', 'GET');
};

// ============ Topics ============
export const fetchTopicById = (topicId: string) => {
  console.log('📤 fetchTopicById called with:', topicId);
  return apiRequest(`/api/config/topics/${topicId}`, 'GET');
};

// ============ Config ============
export const fetchConfig = () => apiRequest('/api/config', 'GET');

// ============ Analysis ============
export const requestAnalysis = async (
  roomId: string,
  messages: any[],
) => {
  try {
    const response = await apiRequest(`/api/analyze`, 'POST', {
      roomId,
      messages,
    });
    return response;
  } catch (error) {
    console.error('❌ Failed to request analysis:', error);
    throw error;
  }
};

export const getUserStatistics = async () => {
  try {
    const response = await apiRequest('/api/users/stats', 'GET');
    return response.stats || null;
  } catch (error) {
    console.error('❌ Failed to get user stats:', error);
    return null;
  }
};