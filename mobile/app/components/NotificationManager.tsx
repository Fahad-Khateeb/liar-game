import React, { useEffect, useState, useRef } from 'react';
import { Alert, AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSocket, connectSocket, getMe } from '../../services/api';
import { Socket } from 'socket.io-client';

interface Notification {
  id: string;
  type: 'exportRequest' | 'exportResponse';
  roomId: string;
  message: string;
  requestedBy?: string;
  expiresAt?: Date;
  isInConversation?: boolean;
}

export default function NotificationManager({ navigation }: any) {
  const [notification, setNotification] = useState<Notification | null>(null);
  const [socketReady, setSocketReady] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const disconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenersSetup = useRef(false);

  // ✅ Step 1: Check if user is logged in before connecting
  useEffect(() => {
  const initSocket = async () => {
    // ✅ Only connect if user is logged in AND we're on a screen that needs socket
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      return;
    }

    const currentRoute = navigation?.getCurrentRoute?.()?.name;
    const needsSocket = ['Home', 'Forum', 'Conversation', 'Matchmaking'].includes(currentRoute);
    
    if (!needsSocket) {
      console.log('ℹ️ Skipping socket on:', currentRoute);
      return;
    }
    
    // ✅ Only connect if not already connected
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

  // ✅ Step 2: Set up listeners when socket is ready
  useEffect(() => {
    // ✅ Don't set up listeners if not authenticated
    if (!socketReady) {
      console.log('⏳ Waiting for socket to be ready...');
      return;
    }

    // ✅ Check if user is logged in
    const checkAuth = async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        console.log('❌ User not logged in, skipping listener setup');
        return;
      }
    };
    checkAuth();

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
    console.log('🔔 Socket ID:', currentSocket.id);
    console.log('🔔 Socket connected:', currentSocket.connected);

    // ✅ Send authenticate event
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

    // ✅ Listen for export requests
    currentSocket.on('exportRequested', (data: any) => {
      console.log('📨 EXPORT REQUEST RECEIVED:', data);
      
      Alert.alert(
        '📤 Export Request',
        `${data.requestedBy || 'A participant'} has requested to export a conversation.`,
        [
          { 
            text: 'Later', 
            style: 'cancel',
            onPress: () => {}
          },
          { 
            text: 'View', 
            onPress: () => {
              if (navigation) {
                navigation.navigate('HistoryDetail', { 
                  roomId: data.roomId,
                  refresh: true
                });
              }
            }
          }
        ]
      );
    });

    // ✅ Listen for export responses
    currentSocket.on('exportResponse', (data: any) => {
      console.log('📨 EXPORT RESPONSE RECEIVED:', data);
      
      let title = '📤 Export Update';
      let message = data.message || 'Export request updated.';
      
      if (data.status === 'approved') {
        title = '✅ Export Approved!';
        message = 'The export request has been approved. You can now publish the conversation to the forum.';
      } else if (data.status === 'rejected') {
        title = '❌ Export Rejected';
        message = 'The export request has been rejected.';
      } else if (data.status === 'expired') {
        title = '⏰ Export Expired';
        message = 'The export request has expired (2-hour window passed).';
      }
      
      Alert.alert(
        title,
        message,
        [
          { 
            text: 'Later', 
            style: 'cancel',
            onPress: () => {}
          },
          { 
            text: 'View', 
            onPress: () => {
              if (navigation) {
                navigation.navigate('HistoryDetail', { 
                  roomId: data.roomId,
                  refresh: true
                });
              }
            }
          }
        ]
      );
    });

    // ✅ Test listeners
    currentSocket.on('testEvent', (data: any) => {
      console.log('🧪 Test event received:', data);
    });

    // ✅ Send test event to verify communication
    setTimeout(() => {
      if (currentSocket) {
        currentSocket.emit('testConnection', { message: 'NotificationManager ready!' });
      }
    }, 1000);

    listenersSetup.current = true;

    return () => {
      currentSocket.off('exportRequested');
      currentSocket.off('exportResponse');
      currentSocket.off('testEvent');
      listenersSetup.current = false;
    };
  }, [socketReady, navigation]);

  // ✅ App state change handler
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
      
      if (disconnectTimer.current) {
        clearTimeout(disconnectTimer.current);
        disconnectTimer.current = null;
      }
    }
    appState.current = nextAppState;
  };

  // ✅ App state listener
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
      if (disconnectTimer.current) clearTimeout(disconnectTimer.current);
    };
  }, []);

  // ✅ Auto-dismiss notification after 30 seconds
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 30000);
    return () => clearTimeout(timer);
  }, [notification]);

  return null;
}