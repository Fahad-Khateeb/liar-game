// frontend/app/Profile.tsx
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Text } from '../components/Text';
import { getUserProfile } from '../services/api';
import { useRoute } from '@react-navigation/native';
import { Colors } from '../styles/colors';
import { ProfileStyles } from '../styles';
import Sidebar, { SideBarButton } from '../components/SideBar';
import { ProfileCharts } from '../components/Charts';
import { parseChallengeStats, parseClassicStats } from '../utils/stats';

type ProfileRouteParams = { userId?: string };

export default function ProfileScreen({ navigation }: any) {
  const route = useRoute();
  const { userId } = (route.params || {}) as ProfileRouteParams;
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState<0 | 1>(0);
  const [challenge, setChallenge] = useState<any>(null);
  const [classic, setClassic] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);


  useEffect(() => {
    let active = true;

    setLoading(true);
    setStatsLoading(true);
    setStatsError(false);
    setUser(null);
    setChallenge(null);
    setClassic(null);

    const loadProfile = async () => {
      try {
        const profile = await getUserProfile(userId);
        if (!active) return;

        // Profile content is independent of chart parsing.
        setUser(profile.user);
        setLoading(false);

        try {
          const parsedChallenge = parseChallengeStats(profile.stats?.[1]);
          const parsedClassic = parseClassicStats(profile.stats?.[2]);

          setChallenge(parsedChallenge);
          setClassic(parsedClassic);
        } catch (error) {
          console.error('Profile stats parsing failed:', error);
          setStatsError(true);
        }
      } catch (error) {
        console.error('Profile loading failed:', error);
        if (active) {
          Alert.alert('Error', userId ? 'Failed to load user profile' : 'Failed to load profile');
        }
      } finally {
        if (active) {
          setLoading(false);
          setStatsLoading(false);
        }
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [userId]);

  if (loading) {
    return (
      <View style={ProfileStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={ProfileStyles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={ProfileStyles.loading}>
        <Text style={ProfileStyles.loadingText}>Profile unavailable</Text>
      </View>
    );
  }

  return (
    <View style={ProfileStyles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={ProfileStyles.scrollContent}
        style={ProfileStyles.scroll}
      >
        <View style={ProfileStyles.head}>
          <View style={ProfileStyles.avatar}>
            <Text style={ProfileStyles.avatarText}>{user.username.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={ProfileStyles.name}>{user.username}</Text>
          <Text style={ProfileStyles.since}>
            Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
        </View>

        <View style={ProfileStyles.stats}>
          <View style={ProfileStyles.statItem}>
            <Text style={ProfileStyles.statNum}>
              {statsLoading ? '…' : statsError ? '—' : (classic?.totalSessions ?? 0)}
            </Text>
            <Text style={ProfileStyles.statLabel}>Classic</Text>
          </View>
          <View style={ProfileStyles.statItem}>
            <Text style={ProfileStyles.statNum}>
              {statsLoading ? '…' : statsError ? '—' : (challenge?.totalSessions ?? 0)}
            </Text>
            <Text style={ProfileStyles.statLabel}>Challenge</Text>
          </View>
        </View>

        <View style={ProfileStyles.modeRow}>
          <TouchableOpacity
            style={[ProfileStyles.tag, ProfileStyles.tagSpacer, mode === 1 ? ProfileStyles.tagActive : null]}
            onPress={() => setMode(1)}
          >
            <Text style={[ProfileStyles.tagText, mode === 1 ? ProfileStyles.tagTextActive : null]}>Classic</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[ProfileStyles.tag, mode === 0 ? ProfileStyles.tagActive : null]}
            onPress={() => setMode(0)}
          >
            <Text style={[ProfileStyles.tagText, mode === 0 ? ProfileStyles.tagTextActive : null]}>Challenge</Text>
          </TouchableOpacity>
        </View>

        {statsLoading ? (
          <ActivityIndicator color={Colors.primary} />
        ) : statsError || !classic || !challenge ? (
          <Text style={ProfileStyles.loadingText}>Statistics unavailable</Text>
        ) : (
          <ProfileCharts mode={mode} classic={classic} challenge={challenge} />
        )}
      </ScrollView>

      <SideBarButton onPress={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navigation={navigation} currentScreen="Profile" />
    </View>
  );
}