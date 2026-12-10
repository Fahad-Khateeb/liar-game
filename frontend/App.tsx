// frontend/App.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './app/context/AuthContext';
import NotificationManager from './app/components/NotificationManager';
import OngoingConversationRibbon from './app/components/OGCRibbon';
import { Colors } from './app/styles';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Screens
import {
  AuthScreen,
  HomeScreen, ProfileScreen,
  ForumScreen, CreateForumPostScreen, ForumPostScreen,
  MatchmakingScreen,
  ClassicScreen, ChallengeScreen,
  HistoryScreen, HistoryDetailScreen
} from './app/screens';

const Stack = createNativeStackNavigator();

function RootNavigator({ navigationRef }: any) {
  const { isAuthenticated, isLoading, setNavigationReady } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = navigationRef?.addListener?.('state', () => {
      const route = navigationRef?.getCurrentRoute?.();
      setCurrentRoute(route?.name || null);
    });
    setNavigationReady();
    return unsubscribe;
  }, [navigationRef]);

  if (isLoading) {
    return null;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      {/* ✅ Global SafeAreaView wrapping the Stack */}
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }} edges={['top', 'bottom']}>
        <Stack.Navigator screenOptions={{ 
          headerShown: false, 
          contentStyle: { backgroundColor: Colors.background }
        }}>
          {!isAuthenticated ? (
            <>
              <Stack.Screen name="Auth" component={AuthScreen} />
            </>
          ) : (
            <>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="History" component={HistoryScreen} />
              <Stack.Screen name="Forum" component={ForumScreen} />
              <Stack.Screen name="ForumPost" component={ForumPostScreen} />
              <Stack.Screen name="Profile" component={ProfileScreen} />
              <Stack.Screen name="Matchmaking" component={MatchmakingScreen} />
              <Stack.Screen name="Classic" component={ClassicScreen} />
              <Stack.Screen name="Challenge" component={ChallengeScreen} />
              <Stack.Screen name="HistoryDetail" component={HistoryDetailScreen} />
              <Stack.Screen name="CreateForumPost" component={CreateForumPostScreen} />
            </>
          )}
        </Stack.Navigator>
      </SafeAreaView>

      {isAuthenticated && <NotificationManager />}
      {isAuthenticated && currentRoute !== 'Classic' && currentRoute !== 'Challenge' && (
        <OngoingConversationRibbon />
      )}
    </NavigationContainer>
  );
}

const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
  },
};

export default function App() {
  const navigationRef = useNavigationContainerRef();
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator navigationRef={navigationRef} theme={AppTheme}/>
      </AuthProvider>
    </SafeAreaProvider>
  );
}