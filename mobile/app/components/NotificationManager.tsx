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

export default function NotificationManager({ navigation }: any) {
  const [socketReady, setSocketReady] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const disconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenersSetup = useRef(false);
  const currentUserId = useRef<string | null>(null);

  const fetchPendingRequests = async () => {
    try {
      console.log('🔍 Fetching pending export requests...');
      const response = await apiRequest('/api/export/pending', 'GET');
      const requests = response.requests || [];
      
      for (const request of requests) {
        await updateConversationExportStatus(request.roomId, request.status);
        
        if (request.receivedBy === currentUserId.current && request.status === 'pending') {
          showExportRequest(request);
        } else if (request.requestedBy === currentUserId.current && request.status === 'approved') {
          showExportApproved(request.roomId);
        } else if (request.requestedBy === currentUserId.current && request.status === 'rejected') {
          showExportRejected();
        }
      }
    } catch (error) {
      console.error('❌ Failed to fetch pending requests:', error);
    }
  };

  const showExportRequest = (data: any) => {
    Alert.alert(
      '📤 Export Request',
      `${data.requestedBy || 'A participant'} has requested to export the conversation.`,
      [
        { text: 'Later', style: 'cancel' },
        { 
          text: 'View History', 
          onPress: () => navigation?.navigate('HistoryDetail', { roomId: data.roomId, refresh: true })
        },
        { 
          text: 'Approve Export', 
          onPress: async () => {
            try {
              await apiRequest('/api/export/update', 'POST', { roomId: data.roomId, consent: true });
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
        { text: 'Later', style: 'cancel' },
        { text: 'Publish to Forum', onPress: () => navigation?.navigate('CreateForumPost', { roomId }) }
      ]
    );
  };

  const showExportRejected = () => {
    Alert.alert('❌ Export Rejected', 'Your export request was declined.', [{ text: 'OK' }]);
  };

  // Socket init
  useEffect(() => {
    const initSocket = async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const currentSocket = getSocket();
      if (currentSocket?.connected) {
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
  }, []);

  // Socket listeners
  useEffect(() => {
    if (!socketReady) {
      console.log('⏳ Waiting for socket to be ready...');
      return;
    }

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

    const setupUser = async () => {
      try {
        const user = await getMe();
        if (user?._id) {
          currentUserId.current = user._id;
          currentSocket.emit('authenticate', user._id);
          currentSocket.emit('joinUserRoom', user._id);
          console.log('🔑 Authenticated socket with user:', user._id);
          
          // Fetch pending requests after authentication
          fetchPendingRequests();
        }
      } catch (error) {
        console.log('❌ Failed to authenticate:', error);
      }
    };
    setupUser();

    currentSocket.on('exportRequested', async (data: any) => {
      console.log('📨 EXPORT REQUEST RECEIVED:', data);
      await saveExportRequest(data.roomId, {
        requestedBy: data.requestedBy,
        requestedAt: data.requestedAt,
        status: 'pending'
      });
      showExportRequest(data);
    });
    // Add this alongside the other listeners
    currentSocket.on('testExport', (data: any) => {
      console.log('🔔🔔🔔 TEST EXPORT RECEIVED in NotificationManager:', data);
      Alert.alert('🧪 Test', 'Test notification received in NotificationManager!');
    });

    currentSocket.on('exportResponse', async (data: any) => {
      console.log('📨 EXPORT RESPONSE RECEIVED:', data);
      await deleteExportRequest(data.roomId);
      await updateConversationExportStatus(data.roomId, data.status);
      if (data.status === 'approved') {
        showExportApproved(data.roomId);
      } else if (data.status === 'rejected') {
        showExportRejected();
      }
    });

    listenersSetup.current = true;

    return () => {
      currentSocket.off('exportRequested');
      currentSocket.off('exportResponse');
      listenersSetup.current = false;
    };
  }, [socketReady]);

  // App state handler
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current === 'background' && nextAppState === 'active') {
        console.log('📱 App reconnected');
        fetchPendingRequests();
        const reconnect = async () => {
          const socket = await connectSocket();
          if (socket) {
            socketRef.current = socket;
            setSocketReady(true);
          }
        };
        reconnect();
        if (disconnectTimer.current) {
          clearTimeout(disconnectTimer.current);
          disconnectTimer.current = null;
        }
      }
      appState.current = nextAppState;
    });
    return () => subscription.remove();
  }, []);

  return null;
}