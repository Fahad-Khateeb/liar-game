import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { apiRequest } from '../services/api';
import { Layout, Typography, Colors } from './styles';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

interface ForumPost {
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
}

export default function ForumScreen({ navigation }: any) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'new' | 'top' | 'controversial'>('new');
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleVote = async (postId: string, vote: 'up' | 'down') => {
    try {
      const data = await apiRequest(`/api/forum/posts/${postId}/vote`, 'POST', { vote });
      setPosts(prev => prev.map(p => 
        p.roomId === postId 
          ? { ...p, upvotes: data.upvotes, downvotes: data.downvotes }
          : p
      ));
    } catch (error) {
      Alert.alert('Error', 'Failed to vote');
    }
  };

  const renderPost = ({ item }: { item: ForumPost }) => (
    <TouchableOpacity 
      style={Layout.forumPostCard}
      onPress={() => navigation.navigate('ForumDetail', { postId: item.roomId })}
    >
      <View style={Layout.forumPostHeader}>
        <Text style={Typography.forumPostTitle}>{item.title}</Text>
        <Text style={Typography.forumPostAuthor}>u/{item.author.username}</Text>
      </View>
      
      {item.content ? (
        <Text style={Typography.forumPostContent} numberOfLines={2}>{item.content}</Text>
      ) : null}
      
      <View style={Layout.forumPostFooter}>
        <View style={Layout.forumVoteContainer}>
          <TouchableOpacity onPress={() => handleVote(item.roomId, 'up')}>
            <Text style={Layout.forumVoteButton}>👍</Text>
          </TouchableOpacity>
          <Text style={Typography.forumVoteCount}>{item.upvotes - item.downvotes}</Text>
          <TouchableOpacity onPress={() => handleVote(item.roomId, 'down')}>
            <Text style={Layout.forumVoteButton}>👎</Text>
          </TouchableOpacity>
        </View>
        <Text style={Typography.forumCommentCount}>💬 {item.commentCount}</Text>
        <Text style={Typography.forumPostDate}>{formatDate(item.createdAt)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={Layout.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={Typography.loadingText}>Loading forum...</Text>
      </View>
    );
  }

  return (
    <View style={Layout.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <View style={Layout.forumHeaderRow}>
        <Text style={Typography.forumTitle}>Community Forum</Text>
        <TouchableOpacity 
          style={Layout.forumCreateButton}
          onPress={() => navigation.navigate('CreateForumPost')}
        >
          <Text style={Typography.forumCreateButtonText}>+ New Post</Text>
        </TouchableOpacity>
      </View>
      
      <View style={Layout.forumSortContainer}>
        {(['new', 'top', 'controversial'] as const).map((sort) => (
          <TouchableOpacity
            key={sort}
            style={[
              Layout.forumSortButton,
              sortBy === sort && Layout.forumSortButtonActive
            ]}
            onPress={() => setSortBy(sort)}
          >
            <Text style={[
              Typography.forumSortText,
              sortBy === sort && Typography.forumSortTextActive
            ]}>
              {sort.charAt(0).toUpperCase() + sort.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.roomId}
        contentContainerStyle={Layout.forumListContent}
        showsVerticalScrollIndicator={false}
      />

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Forum"
      />
    </View>
  );
}