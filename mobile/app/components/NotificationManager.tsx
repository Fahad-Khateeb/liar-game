// mobile/app/components/NotificationManager.tsx
import React, { useEffect, useState, useRef } from 'react';
import { Alert, AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  saveExportRequest,
  deleteExportRequest,
  updateConversationExportStatus,
} from '../../../mobile/services/localStorage';
import { getSocket, connectSocket, getMe, apiRequest } from '../../services/api';
import { Socket } from 'socket.io-client';

interface Notification {
  id: string;
  type: 'exportRequest' | 'exportResponse';
  roomId: string;
  message: string;
  requestedBy?: string;
  expiresAt?: Date;
}

export default function NotificationManager({ navigation }: any) {
  const [notification, setNotification] = useState<Notification | null>(null);
  const [socketReady, setSocketReady] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const disconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenersSetup = useRef(false);
  const currentUserId = useRef<string | null>(null);

  // ===== FETCH PENDING REQUESTS ON APP LOAD =====
  const fetchPendingRequests = async () => {
    try {
      console.log('🔍 Fetching pending export requests...');
      const response = await apiRequest('/api/export/pending', 'GET');
      const requests = response.requests || [];
      
      for (const request of requests) {
        // Update localStorage for each request
        await updateConversationExportStatus(request.roomId, request.status);
        
        // Show notification based on status and role
        if (request.receivedBy === currentUserId.current && request.status === 'pending') {
          // User is the receiver of a pending request
          showExportRequest(request);
        } else if (request.requestedBy === currentUserId.current && request.status === 'approved') {
          // User is the requester and it was approved
          showExportApproved(request.roomId);
        } else if (request.requestedBy === currentUserId.current && request.status === 'rejected') {
          // User is the requester and it was rejected
          showExportRejected();
        }
      }
    } catch (error) {
      console.error('❌ Failed to fetch pending requests:', error);
    }
  };

  // ===== SHOW NOTIFICATION METHODS =====

  const showExportRequest = (data: any) => {
    Alert.alert(
      '📤 Export Request',
      `${data.requestedBy || 'A participant'} has requested to export the conversation.`,
      [
        { 
          text: 'Later', 
          style: 'cancel',
          onPress: () => {}
        },
        { 
          text: 'View History', 
          onPress: () => {
            if (navigation) {
              navigation.navigate('HistoryDetail', { 
                roomId: data.roomId,
                refresh: true
              });
            }
          }
        },
        { 
          text: 'Approve Export', 
          onPress: async () => {
            try {
              await apiRequest('/api/export/update', 'POST', {
                roomId: data.roomId,
                consent: true
              });
              await updateConversationExportStatus(data.roomId, 'approved');
              Alert.alert('✅ Approved', 'You have approved the export request.');
            } catch (error) {
              Alert.alert('Error', 'Failed to approve. Please try again.');
            }
          }
        }
      ]
    );
  };

  const showExportApproved = (roomId: string) => {
    Alert.alert(
      '✅ Export Approved!',
      'Your export request was approved. You can now publish to the forum.',
      [
        { 
          text: 'Later', 
          style: 'cancel',
          onPress: () => {}
        },
        { 
          text: 'Publish to Forum', 
          onPress: () => {
            if (navigation) {
              navigation.navigate('CreateForumPost', { roomId });
            }
          }
        }
      ]
    );
  };

  const showExportRejected = () => {
    Alert.alert(
      '❌ Export Rejected',
      'Your export request was declined.',
      [{ text: 'OK', style: 'cancel' }]
    );
  };

  // ===== SOCKET SETUP =====

  useEffect(() => {
    const initSocket = async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const currentRoute = navigation?.getCurrentRoute?.()?.name;
      const needsSocket = ['Home', 'Forum', 'Conversation', 'Matchmaking'].includes(currentRoute);
      
      if (!needsSocket) {
        console.log('ℹ️ Skipping socket on:', currentRoute);
        return;
      }
      
      const currentSocket = getSocket();
      if (currentSocket?.connected) {
        console.log('✅ Socket already connected');
        socketRef.current = currentSocket;
        setSocketReady(true);
        return;
      }
      
      const socket = await connectSocket();
      if (socket?.connected) {
        socketRef.current = socket;
        setSocketReady(true);
      }
    };
    
    initSocket();
  }, [navigation]);

  // ===== SOCKET LISTENERS =====

  useEffect(() => {
    if (!socketReady) {
      console.log('⏳ Waiting for socket to be ready...');
      return;
    }

    const init = async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        console.log('❌ User not logged in, skipping listener setup');
        return;
      }
      currentUserId.current = userId;

      try {
        const user = await getMe();
        if (user?._id) {
          currentUserId.current = user._id;
        }
      } catch (error) {
        console.log('❌ Failed to get user:', error);
      }
    };
    init();

    if (listenersSetup.current) {
      console.log('🔔 Listeners already set up, skipping...');
      return;
    }

    const currentSocket = socketRef.current || getSocket();
    if (!currentSocket) {
      console.log('❌ No socket after ready');
      return;
    }

    console.log('🔔 Setting up notification listeners');

    const authenticate = async () => {
      try {
        const user = await getMe();
        if (user?._id) {
          currentSocket.emit('authenticate', user._id);
          console.log('🔑 Authenticated socket with user:', user._id);
        }
      } catch (error) {
        console.log('❌ Failed to authenticate:', error);
      }
    };
    authenticate();

    // ===== SOCKET EVENTS =====

    currentSocket.on('exportRequested', async (data: any) => {
      console.log('📨 EXPORT REQUEST RECEIVED:', data);
      
      // Save to localStorage so it persists
      await saveExportRequest(data.roomId, {
        requestedBy: data.requestedBy,
        requestedAt: data.requestedAt,
        status: 'pending'
      });
      
      showExportRequest(data);
    });

    currentSocket.on('exportResponse', async (data: any) => {
      console.log('📨 EXPORT RESPONSE RECEIVED:', data);
      
      // Clean up local storage
      await deleteExportRequest(data.roomId);
      await updateConversationExportStatus(data.roomId, data.status);
      
      if (data.status === 'approved') {
        showExportApproved(data.roomId);
      } else if (data.status === 'rejected') {
        showExportRejected();
      }
    });

    listenersSetup.current = true;

    // ===== FETCH PENDING REQUESTS ON SETUP =====
    fetchPendingRequests();

    return () => {
      currentSocket.off('exportRequested');
      currentSocket.off('exportResponse');
      listenersSetup.current = false;
    };
  }, [socketReady, navigation]);

  // ===== APP STATE =====

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (appState.current === 'background' && nextAppState === 'active') {
      console.log('📱 App reconnected');
      const reconnect = async () => {
        const socket = await connectSocket();
        if (socket) {
          socketRef.current = socket;
          setSocketReady(true);
        }
      };
      reconnect();
      
      // Refresh pending requests when app comes back online
      fetchPendingRequests();
      
      if (disconnectTimer.current) {
        clearTimeout(disconnectTimer.current);
        disconnectTimer.current = null;
      }
    }
    appState.current = nextAppState;
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
      if (disconnectTimer.current) clearTimeout(disconnectTimer.current);
    };
  }, []);

  // Auto-dismiss notification after 30 seconds
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 30000);
    return () => clearTimeout(timer);
  }, [notification]);

  return null;
}