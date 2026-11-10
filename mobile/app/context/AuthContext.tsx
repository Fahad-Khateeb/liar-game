// mobile/app/context/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuthToken, removeAuthToken, setAuthToken } from '../../services/api';

interface User {
  id: string;
  username: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  setNavigationReady: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const navigationReady = useRef(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const setNavigationReady = () => {
    navigationReady.current = true;
  };

  const checkAuth = async () => {
    try {
      const token = await getAuthToken();
      console.log('🔑 Token in Ribbon:', token ? 'Exists' : 'Missing');
      const userId = await AsyncStorage.getItem('userId');
      const username = await AsyncStorage.getItem('username');
      
      if (token && userId && username) {
        setUser({ id: userId, username });
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (token: string, userData: User) => {
    await setAuthToken(token);
    await AsyncStorage.setItem('userId', userData.id);
    await AsyncStorage.setItem('username', userData.username);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await removeAuthToken();
    await AsyncStorage.removeItem('userId');
    await AsyncStorage.removeItem('username');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login, logout, setNavigationReady }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};