// mobile/app/profile.tsx
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Text } from '../app/components/Text';
import { getMe, removeAuthToken, apiRequest } from '../services/api';
import { CommonActions } from '@react-navigation/native';
import { Colors, ProfileStyles } from './styles';
import Sidebar, { SideBarButton } from './components/Sidebar';
import { useRoute } from '@react-navigation/native';
import { BarChart, PieChart, LineChart } from './components/Charts';
import { getUserStatistics } from '../services/api';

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
  const [challengeStats, setChallengeStats] = useState<any>(null);
  const [trendHistory, setTrendHistory] = useState<any[]>([]);
  const [classicStats, setClassicStats] = useState<any>(null);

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
      
      const response = await apiRequest('/api/users/stats', 'GET');
      // ✅ stats is inside response.stats
      const stats = response.stats || [];

      // Parse classicStats (index 3)
      const classicStatsData = stats[3] || [];
      setClassicStats({
        totalSessions: classicStatsData[0] || 0,
        linguistic: classicStatsData[1] || [],
        critical: classicStatsData[2] || [],
        social: classicStatsData[3] || []
      });
      
      if (stats.length > 0) {
        // ✅ stats[0] = totalSessions
        // ✅ stats[1] = trendHistory
        // ✅ stats[2] = challengeStats
        // ✅ stats[3] = classicStats
        // ✅ stats[4] = achievements
        
        const challengeStats = stats[2] || [];
        setChallengeStats({
          totalSessions: challengeStats[0] || 0,
          honesty: challengeStats[1] || 0,
          trust: challengeStats[2] || 0,
          deduction: challengeStats[3] || 0,
          pickPrediction: challengeStats[4] || 0,
          guessPrediction: challengeStats[5] || 0,
          consistency: challengeStats[6] || 0,
          originalPickPreference: { 
            red: challengeStats[7]?.[0] || 0, 
            blue: challengeStats[7]?.[1] || 0 
          },
          finalPickPreference: { 
            red: challengeStats[8]?.[0] || 0, 
            blue: challengeStats[8]?.[1] || 0 
          }
        });
        
        const trend = stats[1] || [0, [], [], [], [], []];
        const trendData = trend[0] > 0 ? 
          Array.from({ length: trend[0] }, (_, i) => ({
            totalSessions: i + 1,
            honesty: trend[1]?.[i] || 0,
            trust: trend[2]?.[i] || 0,
            deduction: trend[3]?.[i] || 0,
            pickPrediction: trend[4]?.[i] || 0,
            guessPrediction: trend[5]?.[i] || 0
          })) : [];
        setTrendHistory(trendData);
      }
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
      
      const response = await apiRequest('/api/users/stats', 'GET');
      const stats = response.stats || [];

            const classicStatsData = stats[3] || [];
      setClassicStats({
        totalSessions: classicStatsData[0] || 0,
        linguistic: classicStatsData[1] || [],
        critical: classicStatsData[2] || [],
        social: classicStatsData[3] || []
      });
      
      if (stats.length > 0) {
        const challengeStats = stats[2] || [];
        setChallengeStats({
          totalSessions: challengeStats[0] || 0,
          honesty: challengeStats[1] || 0,
          trust: challengeStats[2] || 0,
          deduction: challengeStats[3] || 0,
          pickPrediction: challengeStats[4] || 0,
          guessPrediction: challengeStats[5] || 0,
          consistency: challengeStats[6] || 0,
          originalPickPreference: {
            red: challengeStats[7]?.[0] || 0,
            blue: challengeStats[7]?.[1] || 0
          },
          finalPickPreference: {
            red: challengeStats[8]?.[0] || 0,
            blue: challengeStats[8]?.[1] || 0
          }
        });
        
        const trend = stats[1] || [0, [], [], [], [], []];
        const trendData = trend[0] > 0
          ? Array.from({ length: trend[0] }, (_, i) => ({
              totalSessions: i + 1,
              honesty: trend[1]?.[i] || 0,
              trust: trend[2]?.[i] || 0,
              deduction: trend[3]?.[i] || 0,
              pickPrediction: trend[4]?.[i] || 0,
              guessPrediction: trend[5]?.[i] || 0
            }))
          : [];
        setTrendHistory(trendData);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load user profile');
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

  // Build chart data from trendHistory
  const chartData = trendHistory.length > 0 
    ? trendHistory.map((entry: any) => ({
        honesty: entry?.honesty || 0,
        trust: entry?.trust || 0,
        deduction: entry?.deduction || 0,
        pickPrediction: entry?.pickPrediction || 0,
        guessPrediction: entry?.guessPrediction || 0
      }))
    : [{ honesty: 0, trust: 0, deduction: 0, pickPrediction: 0, guessPrediction: 0 }];

  const xLabels = trendHistory.length > 0 
    ? trendHistory.map((entry: any) => `S${entry.totalSessions}`)
    : ['Start'];

  if (loading) {
    return (
      <View style={ProfileStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={ProfileStyles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  const hasStats = challengeStats && challengeStats.totalSessions > 0;

  return (
    <View style={ProfileStyles.container}>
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

        {/* Total Sessions */}
        <View style={ProfileStyles.stats}>
          <View style={ProfileStyles.statItem}>
            <Text style={ProfileStyles.statNum}>{classicStats?.totalSessions || 0}</Text>
            <Text style={ProfileStyles.statLabel}>Classic</Text>
          </View>
          {hasStats && (
            <View style={ProfileStyles.statItem}>
              <Text style={ProfileStyles.statNum}>{challengeStats.totalSessions}</Text>
              <Text style={ProfileStyles.statLabel}>Challenge</Text>
            </View>
          )}
        </View>

        {/* Challenge Stats */}
        {hasStats ? (
          <View style={[ProfileStyles.analytics, { width: '100%', paddingHorizontal: 16, alignItems: 'flex-start' }]}>
            <Text style={ProfileStyles.analyticsTitle}>🎯 Challenge Stats</Text>

            {/* Bar Charts */}
            <BarChart label="Honesty" value={challengeStats.honesty || 0} color="#2ecc71" />
            <BarChart label="Trust" value={challengeStats.trust || 0} color="#3498db" />
            <BarChart label="Deduction" value={challengeStats.deduction || 0} color="#9b59b6" />
            <BarChart label="Pick Prediction" value={challengeStats.pickPrediction || 0} color="#f39c12" />
            <BarChart label="Guess Prediction" value={challengeStats.guessPrediction || 0} color="#e67e22" />

            {/* Line Chart - Trends */}
              <LineChart data={chartData} xLabels={xLabels} />
            
            {/* Pie Charts */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 8, width: '100%' }}>
              <PieChart
                red={challengeStats.originalPickPreference?.red || 0}
                blue={challengeStats.originalPickPreference?.blue || 0}
                title="Original Pick"
              />
              <PieChart
                red={challengeStats.finalPickPreference?.red || 0}
                blue={challengeStats.finalPickPreference?.blue || 0}
                title="Final Pick"
              />
            </View>

            {/* Consistency below pies */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, width: '100%' }}>
              <Text style={{ fontSize: 14, color: Colors.textSecondary }}>Consistency</Text>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: Colors.text }}>
                {Math.round(challengeStats.consistency * 100)}%
              </Text>
            </View>
          </View>
        ) : (
          <View style={ProfileStyles.analytics}>
            <Text style={[ProfileStyles.empty, { textAlign: 'center', paddingVertical: 20 }]}>
              📈 No Challenge Data Yet
            </Text>
            <Text style={[ProfileStyles.empty, { textAlign: 'center', fontSize: 14, opacity: 0.6 }]}>
              Complete a challenge to see your stats here.
            </Text>
          </View>
        )}

        {/* Topics */}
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

        {/* Logout */}
        {isOwner && (
          <TouchableOpacity style={ProfileStyles.logoutBtn} onPress={handleLogout}>
            <Text style={ProfileStyles.logoutText}>🚪 Logout</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <SideBarButton onPress={() => setSidebarOpen(true)} />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Profile"
      />
    </View>
  );
}