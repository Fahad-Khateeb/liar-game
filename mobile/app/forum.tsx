// forum.tsx
import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text } from '../app/components/Text';
import ClickableUsername from '../app/components/ClickableUsername';
import { useForumList, timeAgo } from './utils/forumUtils';
import { Colors, ForumStyles } from './styles';
import { getCategoryColor, getCategoryColorWithOpacity } from './utils/categoryColors';
import Sidebar, { SideBarButton } from './components/Sidebar';
import { RefreshControl } from 'react-native';

export default function ForumScreen({ navigation }: any) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    posts,
    loading,
    sortBy,
    setSortBy,
    refreshing,
    onRefresh,
    votePost
  } = useForumList();

  const renderPost = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={ForumStyles.card}
      onPress={() => navigation.navigate('ForumPost', { postId: item._id })}
    >
      <View style={ForumStyles.row}>
        <View style={ForumStyles.voteCol}>
          <TouchableOpacity onPress={() => votePost(item._id, 'up')}>
            <Text style={[ForumStyles.voteArrow, item.userVote === 'up' && { color: Colors.primary }]}>▲</Text>
          </TouchableOpacity>
          <Text style={ForumStyles.voteScore}>{item.upvotes - item.downvotes}</Text>
          <TouchableOpacity onPress={() => votePost(item._id, 'down')}>
            <Text style={[ForumStyles.voteArrow, item.userVote === 'down' && { color: Colors.error }]}>▼</Text>
          </TouchableOpacity>
        </View>

        <View style={ForumStyles.contentCol}>
          <View style={ForumStyles.titleRow}>
            <Text style={ForumStyles.postTitle}>{item.title}</Text>
            <View style={ForumStyles.participants}>
              {item.log?.participants?.map((p: any, index: number) => (
                <TouchableOpacity 
                  key={p.userId}
                  onPress={() => navigation.navigate('Profile', { userId: p.userId })}
                >
                  <Text style={[ForumStyles.participant, index > 0 && { color: Colors.textSecondary }]}>
                    {index === 0 ? p.username : ` | ${p.username}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          {item.log?.topic && (
            <View style={[ForumStyles.topicTag, { backgroundColor: getCategoryColorWithOpacity(item.log.topic.category) }]}>
              <Text style={[ForumStyles.topicTagText, { color: getCategoryColor(item.log.topic.category) }]}>
                {item.log.topic.category}
              </Text>
            </View>
          )}
          
          <Text style={ForumStyles.postContent} numberOfLines={1}>
            {item.status === 1 ? '[deleted]' : item.content || ''}
          </Text>
          
          <View style={ForumStyles.cardFoot}>
            <Text style={ForumStyles.commentCount}>{item.comments?.length || 0} comments</Text>
            <Text style={ForumStyles.postDate}>
              {timeAgo(item.createdAt)} by <ClickableUsername userId={item.author.userId} username={item.author.username} navigation={navigation} />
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
      <View style={ForumStyles.head}>
        <Text style={ForumStyles.title}>Community Forum</Text>
      </View>
      
      <View style={ForumStyles.sortRow}>
        <View style={ForumStyles.sort}>
          {(['new', 'top', 'controversial'] as const).map((sort) => (
            <TouchableOpacity
              key={sort}
              style={[ForumStyles.sortBtn, sortBy === sort && ForumStyles.sortBtnActive]}
              onPress={() => setSortBy(sort)}
            >
              <Text style={[ForumStyles.sortText, sortBy === sort && ForumStyles.sortTextActive]}>
                {sort.charAt(0).toUpperCase() + sort.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <TouchableOpacity style={ForumStyles.newBtn} onPress={() => navigation.navigate('CreateForumPost', { postType: 'general' })}>
          <Text style={ForumStyles.newBtnText}>+</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item._id}
        contentContainerStyle={ForumStyles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      <SideBarButton onPress={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navigation={navigation} currentScreen="Forum" />
    </View>
  );
}