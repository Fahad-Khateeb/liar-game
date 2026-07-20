import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { getMe, removeAuthToken, clearSelectedTopic } from '../services/api';
import { Layout, Typography, ButtonStyles, Colors } from './styles';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

export default function ProfileScreen({ navigation }: any) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getMe();
      setUser(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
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
            await removeAuthToken();
            navigation.replace('Login');
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={Layout.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={Typography.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={Layout.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <View style={Layout.profileHeader}>
        <View style={Layout.avatar}>
          <Text style={Typography.avatarText}>
            {user?.username?.charAt(0).toUpperCase() || '?'}
          </Text>
        </View>
        <Text style={Typography.welcome}>{user?.username}</Text>
        <Text style={Typography.memberSince}>
          Member since {new Date(user?.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <View style={Layout.statsContainer}>
        <View style={Layout.statItem}>
          <Text style={Typography.statNumber}>{user?.totalDebates || 0}</Text>
          <Text style={Typography.statLabel}>Debates</Text>
        </View>
        <View style={Layout.statItem}>
          <Text style={Typography.statNumber}>{user?.debatesWon || 0}</Text>
          <Text style={Typography.statLabel}>Wins</Text>
        </View>
        <View style={Layout.statItem}>
          <Text style={Typography.statNumber}>{user?.debatesLost || 0}</Text>
          <Text style={Typography.statLabel}>Losses</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[ButtonStyles.primary, { marginTop: 20 }]}
        onPress={handleLogout}
      >
        <Text style={Typography.buttonText}>Logout</Text>
      </TouchableOpacity>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Profile"
      />
    </View>
  );
}