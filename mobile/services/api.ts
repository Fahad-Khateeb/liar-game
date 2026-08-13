// mobile/services/api.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import io, { Socket } from 'socket.io-client';
import { saveReportLocal } from './localStorage';

const BACKEND_URL = 'http://192.168.1.159:3000';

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
  return apiRequest('/api/auth/login', 'POST', { username, password });
};

export const getMe = async () => {
  const userId = await AsyncStorage.getItem('userId');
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

// ============ 🧠 Analysis ============
export const requestConversationAnalysis = async (
  roomId: string,
  messages: any[],
  topic: string,
  opponentId: string,
  opponentUsername: string,
  duration: number,
  mode: string = 'classic'
) => {
  try {
    console.log('🧠 Requesting analysis for room:', roomId);
    const response = await apiRequest(`/api/analyze/${roomId}`, 'POST', {
      messages: messages,
      topic: topic,
      opponentId: opponentId,
      opponentUsername: opponentUsername,
      duration: duration,
      mode: mode,
      topicCategory: 'General',
      _startTime: Date.now()
    });
    console.log('✅ Analysis request completed');
    return response;
  } catch (error) {
    console.error('❌ Failed to request analysis:', error);
    throw error;
  }
};

export const getConversationAnalysis = async (roomId: string) => {
  try {
    console.log('🔍 Getting analysis for room:', roomId);
    const response = await apiRequest(`/api/analysis/${roomId}`, 'GET');
    
    if (response && response.analysis) {
      await saveReportLocal(response.analysis);
      return response.analysis;
    }
    
    if (response && response.report) {
      await saveReportLocal(response.report);
      return response.report;
    }
    
    return null;
  } catch (error: any) {
    if (error.message?.includes('404') || error.message?.includes('not found')) {
      console.log('ℹ️ No analysis found for room:', roomId);
      return null;
    }
    console.error('❌ Failed to get analysis:', error);
    return null;
  }
};

export const getUserAnalysisReports = async (limit: number = 20, offset: number = 0) => {
  try {
    const response = await apiRequest(`/api/reports?limit=${limit}&offset=${offset}`, 'GET');
    return response.reports || [];
  } catch (error) {
    console.error('❌ Failed to get user reports:', error);
    return [];
  }
};

export const getUserStats = async () => {
  try {
    const response = await apiRequest('/api/stats', 'GET');
    return response.stats || null;
  } catch (error) {
    console.error('❌ Failed to get user stats:', error);
    return null;
  }
};

export const getAnalysisReport = async (reportId: string) => {
  try {
    const response = await apiRequest(`/api/report/${reportId}`, 'GET');
    return response.report || null;
  } catch (error) {
    console.error('❌ Failed to get report:', error);
    return null;
  }
};