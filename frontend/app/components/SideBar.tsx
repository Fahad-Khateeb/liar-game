// frontend/app/components/SideBar.tsx
import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { SideBarStyles } from '../styles';
import { useAuth } from '../context/AuthContext';

interface SideBarProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: any;
  currentScreen: string;
}

export const SideBarButton = ({ onPress }: { onPress: () => void }) => (
  <TouchableOpacity style={SideBarStyles.SideBarButton} onPress={onPress}>
    <Text style={SideBarStyles.ribbonText}>☰</Text>
  </TouchableOpacity>
);

export default function SideBar({ isOpen, onClose, navigation, currentScreen }: SideBarProps) {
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
    navigation.navigate(screen, screen === 'Profile' ? { userId: undefined } : undefined);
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
            await logout();
            onClose();
            setTimeout(() => {
              navigation.replace('Auth');
            }, 100);
          }
        }
      ]
    );
  };

  return (
    <>
      <TouchableOpacity style={SideBarStyles.overlay} activeOpacity={1} onPress={onClose} />
      
      <View style={SideBarStyles.container}>
        <View style={SideBarStyles.header}>
          <Text style={SideBarStyles.title}>Liar Game</Text>
          <Text style={SideBarStyles.subtitle}>Train Your Mind</Text>
        </View>

        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              SideBarStyles.menuItem,
              currentScreen === item.key && SideBarStyles.menuItemActive,
            ]}
            onPress={() => handleNavigate(item.key)}
          >
            <Text style={SideBarStyles.menuIcon}>{item.icon}</Text>
            <Text
              style={[
                SideBarStyles.menuText,
                currentScreen === item.key && SideBarStyles.menuTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[SideBarStyles.menuItem, SideBarStyles.logoutItem]}
          onPress={handleLogout}
        >
          <Text style={SideBarStyles.menuIcon}>🚪</Text>
          <Text style={SideBarStyles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}