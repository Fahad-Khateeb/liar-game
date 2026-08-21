// forum.tsx
import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import ClickableUsername from '../app/components/ClickableUsername';
import { apiRequest } from '../services/api';
import { Colors, ForumStyles } from './styles';
import { getCategoryColor, getCategoryColorWithOpacity } from './utils/categoryColors';
import Sidebar, { SideBarButton } from './components/Sidebar';
import { RefreshControl } from 'react-native';

interface Message {
  userId: string;
  username: string;
  text: string;
  timestamp: Date;
}

interface post {
  roomId: string;
  title: string;
  content: string;
  author: {
    userId: string;
    username: string;
  };
  upvotes: number;
  downvotes: number;
  commentCount: number;
  createdAt: string;
  userVote?: 'up' | 'down' | null;
  conversationLog?: {
    topic: { id: string; title: string; category: string };
    participants: { userId: string; username: string }[];
    messages: Message[];
    duration: number;
  };
}

export default function ForumScreen({ navigation }: any) {
  const [posts, setPosts] = useState<post[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'new' | 'top' | 'controversial'>('new');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPosts();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [sortBy]);

  const fetchPosts = async () => {
    try {
      const data = await apiRequest(`/api/forum/posts?sort=${sortBy}`, 'GET');
      setPosts(data.posts || []);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load forum posts');
    } finally {
      setLoading(false);
    }
  };

  const timeAgo = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60,
    };
    
    if (seconds < 60) return 'just now';
    if (seconds < intervals.hour) {
      const mins = Math.floor(seconds / intervals.minute);
      return `${mins}m ago`;
    }
    if (seconds < intervals.day) {
      const hours = Math.floor(seconds / intervals.hour);
      return `${hours}h ago`;
    }
    if (seconds < intervals.week) {
      const days = Math.floor(seconds / intervals.day);
      return `${days}d ago`;
    }
    if (seconds < intervals.month) {
      const weeks = Math.floor(seconds / intervals.week);
      return `${weeks}w ago`;
    }
    if (seconds < intervals.year) {
      const months = Math.floor(seconds / intervals.month);
      return `${months}mo ago`;
    }
    const years = Math.floor(seconds / intervals.year);
    return `${years}y ago`;
  };

  const handleVote = async (postId: string, vote: 'up' | 'down') => {
    try {
      const data = await apiRequest(`/api/forum/posts/${postId}/vote`, 'POST', { vote });
      setPosts(prev => prev.map(p => 
        p.roomId === postId 
          ? { 
              ...p, 
              upvotes: data.upvotes, 
              downvotes: data.downvotes,
              userVote: data.userVote
            }
          : p
      ));
    } catch (error) {
      Alert.alert('Error', 'Failed to vote');
    }
  };

  const renderPost = ({ item }: { item: post }) => (
    <TouchableOpacity 
      style={ForumStyles.card}
      onPress={() => navigation.navigate('ForumPost', { postId: item.roomId })}
    >
      <View style={ForumStyles.row}>
        {/* Vote Column */}
        <View style={ForumStyles.voteCol}>
          <TouchableOpacity onPress={() => handleVote(item.roomId, 'up')}>
            <Text style={[
              ForumStyles.voteArrow,
              item.userVote === 'up' && { color: Colors.primary }
            ]}>▲</Text>
          </TouchableOpacity>
          <Text style={ForumStyles.voteScore}>{item.upvotes - item.downvotes}</Text>
          <TouchableOpacity onPress={() => handleVote(item.roomId, 'down')}>
            <Text style={[
              ForumStyles.voteArrow,
              item.userVote === 'down' && { color: Colors.error }
            ]}>▼</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={ForumStyles.contentCol}>
          {/* Title + Participants */}
          <View style={ForumStyles.titleRow}>
            <Text style={ForumStyles.postTitle}>{item.title}</Text>
            <View style={ForumStyles.participants}>
              {item.conversationLog?.participants?.map((p, index) => (
                <TouchableOpacity 
                  key={p.userId}
                  onPress={() => navigation.navigate('Profile', { userId: p.userId })}
                >
                  <Text style={[
                    ForumStyles.participant,
                    index > 0 && { color: Colors.textSecondary }
                  ]}>
                    {index === 0 ? p.username : ` | ${p.username}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          {/* Topic Tag */}
          {item.conversationLog?.topic && (
          <View style={[
            ForumStyles.topicTag,
            { backgroundColor: getCategoryColorWithOpacity(item.conversationLog.topic.category) }
          ]}>
            <Text style={[
              ForumStyles.topicTagText,
              { color: getCategoryColor(item.conversationLog.topic.category) }
            ]}>
              {item.conversationLog.topic.title}
            </Text>
          </View>
        )}
          
          {/* Brief Content (1 line) */}
          {item.content ? (
            <Text style={ForumStyles.postContent} numberOfLines={1}>
              {item.content}
            </Text>
          ) : null}
          
          {/* Footer: Comments + Uploader */}
          <View style={ForumStyles.cardFoot}>
            <Text style={ForumStyles.commentCount}>{item.commentCount || 0} comments</Text>
            <Text style={ForumStyles.postDate}>
              {timeAgo(item.createdAt)} by {' '}<ClickableUsername userId={item.author.userId} username={item.author.username} navigation={navigation} />
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={ForumStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={ForumStyles.loadingText}>Loading forum...</Text>
      </View>
    );
  }

  return (
      <View style={ForumStyles.container}>
        
        {/* Header - Centered title */}
        <View style={ForumStyles.head}>
          <Text style={ForumStyles.title}>Community Forum</Text>
        </View>
        
        {/* Sort Row with New Post Button */}
        <View style={ForumStyles.sortRow}>
          <View style={ForumStyles.sort}>
            {(['new', 'top', 'controversial'] as const).map((sort) => (
              <TouchableOpacity
                key={sort}
                style={[
                  ForumStyles.sortBtn,
                  sortBy === sort && ForumStyles.sortBtnActive
                ]}
                onPress={() => setSortBy(sort)}
              >
                <Text style={[
                  ForumStyles.sortText,
                  sortBy === sort && ForumStyles.sortTextActive
                ]}>
                  {sort.charAt(0).toUpperCase() + sort.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <TouchableOpacity 
            style={ForumStyles.newBtn}
            onPress={() => navigation.navigate('CreateForumPost', { postType: 'general' })}
          >
            <Text style={ForumStyles.newBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={posts}
          renderItem={renderPost}
          keyExtractor={(item) => item.roomId}
          contentContainerStyle={ForumStyles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />

        <SideBarButton onPress={() => setSidebarOpen(true)} />
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          navigation={navigation}
          currentScreen="Forum"
        />
      </View>
  );
}