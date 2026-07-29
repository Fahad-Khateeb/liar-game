// profile.tsx - Fix the comment and button placement
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Text } from '../app/components/Text';
import { getMe, removeAuthToken, clearSelectedTopic, apiRequest } from '../services/api';
import { CommonActions } from '@react-navigation/native';
import { Colors, ProfileStyles } from './styles';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';
import { useRoute } from '@react-navigation/native';

type ProfileRouteParams = {
  userId?: string;
};

export default function ProfileScreen({ navigation }: any) {
  const route = useRoute();
  const { userId } = (route.params || {}) as ProfileRouteParams;
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (userId) {
      fetchUserProfile(userId);
    } else {
      fetchOwnProfile();
    }
  }, [userId]);

  const fetchOwnProfile = async () => {
    try {
      const data = await getMe();
      setUser(data);
      setIsOwner(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async (targetUserId: string) => {
    try {
      const data = await apiRequest(`/api/users/${targetUserId}`, 'GET');
      setUser(data);
      setIsOwner(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to load user profile');
      navigation.goBack();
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
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      })
    );
  };

  const badges: any[] = [];

  if (loading) {
    return (
      <View style={ProfileStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={ProfileStyles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={ProfileStyles.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20, alignItems: 'center' }}
        style={{ width: '100%' }}
      >
        {/* Avatar & Name */}
        <View style={ProfileStyles.head}>
          <View style={ProfileStyles.avatar}>
            <Text style={ProfileStyles.avatarText}>
              {user?.username?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>
          <Text style={ProfileStyles.name}>{user?.username || 'User'}</Text>
          <Text style={ProfileStyles.since}>
            Joined {user?.createdAt 
              ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
              : 'recently'}
          </Text>
        </View>

        {/* Stats - Sessions only */}
        <View style={ProfileStyles.stats}>
          <View style={ProfileStyles.statItem}>
            <Text style={ProfileStyles.statNum}>{user?.totalDebates || 0}</Text>
            <Text style={ProfileStyles.statLabel}>Sessions</Text>
          </View>
        </View>

        {/* Top Topics - from actual debates */}
        <View style={ProfileStyles.topics}>
          <Text style={ProfileStyles.topicsTitle}>📊 Topics Discussed</Text>
          <View style={ProfileStyles.topicsRow}>
            {user?.topTopics && user.topTopics.length > 0 ? (
              user.topTopics.map((topic: any, i: number) => (
                <View key={i} style={ProfileStyles.tag}>
                  <Text style={ProfileStyles.tagText}>
                    {topic.name} ({topic.count})
                  </Text>
                </View>
              ))
            ) : (
              <Text style={ProfileStyles.empty}>No topics yet</Text>
            )}
          </View>
        </View>

        {/* Logout Button - Owner only */}
        {isOwner && (
          <TouchableOpacity 
            style={ProfileStyles.logoutBtn}
            onPress={handleLogout}
          >
            <Text style={ProfileStyles.logoutText}>🚪 Logout</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Profile"
      />
    </View>
  );
}