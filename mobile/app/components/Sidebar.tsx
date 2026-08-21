// mobile/app/components/Sidebar.tsx
import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { SidebarStyles } from '../styles/sidebar';
import { clearSelectedTopic } from '../../services/api';
import { useAuth } from '../context/AuthContext';
import { CommonActions } from '@react-navigation/native';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: any;
  currentScreen: string;
}

export const SideBarButton = ({ onPress }: { onPress: () => void }) => (
  <TouchableOpacity style={SidebarStyles.SideBarButton} onPress={onPress}>
    <Text style={SidebarStyles.ribbonText}>☰</Text>
  </TouchableOpacity>
);

export default function Sidebar({ isOpen, onClose, navigation, currentScreen }: SidebarProps) {
  const { logout } = useAuth();

  if (!isOpen) return null;

  const menuItems = [
    { key: 'Home', icon: '🏠', label: 'Home' },
    { key: 'History', icon: '📋', label: 'History' },
    { key: 'Forum', icon: '💬', label: 'Forum' },
    { key: 'Profile', icon: '👤', label: 'Profile' },
  ];

  const handleNavigate = (screen: string) => {
    onClose();
    navigation.navigate(screen);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await clearSelectedTopic();
            await logout();
            onClose();
            setTimeout(() => {
              navigation.replace('Login');
            }, 100);
          }
        }
      ]
    );
  };

  return (
    <>
      <TouchableOpacity style={SidebarStyles.overlay} activeOpacity={1} onPress={onClose} />
      
      <View style={SidebarStyles.container}>
        <View style={SidebarStyles.header}>
          <Text style={SidebarStyles.title}>Liar Game</Text>
          <Text style={SidebarStyles.subtitle}>Train Your Mind</Text>
        </View>

        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              SidebarStyles.menuItem,
              currentScreen === item.key && SidebarStyles.menuItemActive,
            ]}
            onPress={() => handleNavigate(item.key)}
          >
            <Text style={SidebarStyles.menuIcon}>{item.icon}</Text>
            <Text
              style={[
                SidebarStyles.menuText,
                currentScreen === item.key && SidebarStyles.menuTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}

        <View style={SidebarStyles.divider} />

        <TouchableOpacity
          style={[SidebarStyles.menuItem, SidebarStyles.logoutItem]}
          onPress={handleLogout}
        >
          <Text style={SidebarStyles.menuIcon}>🚪</Text>
          <Text style={SidebarStyles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}