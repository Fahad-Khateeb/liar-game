// mobile/App.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './app/context/AuthContext';
import NotificationManager from './app/components/NotificationManager';
import { ConversationProvider, useConversation } from './app/context/ConversationContext';
import OngoingConversationRibbon from './app/components/OngoingConversationRibbon';

// Screens
import LoginScreen from './app/login';
import RegisterScreen from './app/register';
import HomeScreen from './app/index';
import TopicsScreen from './app/topics';
import MatchmakingScreen from './app/matchmaking';
import ConversationScreen from './app/conversation';
import HistoryScreen from './app/history';
import HistoryDetailScreen from './app/historyDetail';
import ForumScreen from './app/forum';
import ForumPostScreen from './app/forumPost';
import CreateForumPostScreen from './app/createForumPost';
import ProfileScreen from './app/profile';
import AnalysisScreen from './app/analysis';

const Stack = createNativeStackNavigator();

function RootNavigator({ navigationRef }: any) {
  const { isAuthenticated, isLoading, setNavigationReady } = useAuth();
  const { isInConversation } = useConversation();
  const [currentRoute, setCurrentRoute] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = navigationRef?.addListener?.('state', () => {
      const route = navigationRef?.getCurrentRoute?.();
      setCurrentRoute(route?.name || null);
    });
    
    // Navigation is ready
    setNavigationReady();
    
    return unsubscribe;
  }, [navigationRef]);

  if (isLoading) {
    return null;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Forum" component={ForumScreen} />
            <Stack.Screen name="ForumPost" component={ForumPostScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Topics" component={TopicsScreen} />
            <Stack.Screen name="Matchmaking" component={MatchmakingScreen} />
            <Stack.Screen name="Conversation" component={ConversationScreen} />
            <Stack.Screen name="HistoryDetail" component={HistoryDetailScreen} />
            <Stack.Screen name="CreateForumPost" component={CreateForumPostScreen} />
            <Stack.Screen name="Analysis" component={AnalysisScreen} />
          </>
        )}
      </Stack.Navigator>
      {isAuthenticated && <NotificationManager navigation={navigationRef} />}
      {isAuthenticated && isInConversation && currentRoute !== 'Conversation' && (
        <OngoingConversationRibbon />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  const navigationRef = useNavigationContainerRef();
  return (
    <AuthProvider>
      <ConversationProvider>
        <RootNavigator navigationRef={navigationRef} />
      </ConversationProvider>
    </AuthProvider>
  );
}