import AsyncStorage from '@react-native-async-storage/async-storage';
import io, { Socket } from 'socket.io-client';

const BACKEND_URL = 'http://192.168.1.159:3000';

// ============ Socket.io ============
let socket: Socket | null = null;
let isConnecting = false;
let connectionAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 3;

export const getSocket = (): Socket | null => socket;


export const connectSocket = async (): Promise<Socket | null> => {
  // ✅ Prevent multiple connection attempts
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
  
  // ✅ Check if already connected
  if (socket?.connected) {
    console.log('✅ Socket already connected');
    return socket;
  }
  
  // ✅ Limit reconnection attempts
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
    connectionAttempts = 0; // ✅ Reset on successful connection
  });
  
  socket.on('connect_error', (error) => {
    console.log('❌ Socket connect error:', error.message);
    isConnecting = false;
  });
  
  socket.on('disconnect', (reason) => {
    console.log('🔴 Socket disconnected:', reason);
    isConnecting = false;
  });
  
  socket.on('authenticated', () => {
    // ✅ Remove this log - too noisy
    // console.log('✅ Socket authenticated successfully');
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

// ============ User ID Management ============
export const setUserId = (userId: string) => AsyncStorage.setItem('userId', userId);
export const getUserId = (): Promise<string | null> => AsyncStorage.getItem('userId');
export const removeUserId = () => AsyncStorage.removeItem('userId');

// ============ Auth Token ============
export const setAuthToken = (token: string) => {
  return AsyncStorage.setItem('authToken', token);
};

export const getAuthToken = (): Promise<string | null> => {
  return AsyncStorage.getItem('authToken');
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
  
  // ✅ Send Bearer token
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
  const data = await apiRequest('/api/auth/register', 'POST', { username, password });
   if (data.token) {
    await setAuthToken(data.token);
  }
  if (data.user) {
    await AsyncStorage.setItem('userId', data.user.id);
    await AsyncStorage.setItem('username', data.user.username);
  }
  return data;
};

export const login = async (username: string, password: string) => {
  const data = await apiRequest('/api/auth/login', 'POST', { username, password });
  if (data.token) {
    await setAuthToken(data.token);
  }
  if (data.user) {
    await AsyncStorage.setItem('userId', data.user.id);
    await AsyncStorage.setItem('username', data.user.username);
  }
  return data;
};

export const getMe = async () => {
  const userId = await getUserId();
  if (!userId) throw new Error('Not logged in');
  return apiRequest('/api/auth/me', 'GET');
};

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