import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { apiRequest } from '../services/api';
import { Layout, Typography, ButtonStyles, InputStyles, Colors } from './styles';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

export default function CreateForumPostScreen({ route, navigation }: any) {
  const { roomId } = route.params || {};
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [canShare, setCanShare] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (roomId) {
      checkIfShareable();
    } else {
      setChecking(false);
      Alert.alert('Error', 'No debate selected to share');
      navigation.goBack();
    }
  }, []);

  const checkIfShareable = async () => {
    try {
      const data = await apiRequest(`/api/forum/posts/check/${roomId}`, 'GET');
      if (data.exists) {
        Alert.alert('Already Shared', 'This debate has already been posted to the forum.');
        navigation.goBack();
      } else {
        setCanShare(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to check debate status');
      navigation.goBack();
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/api/forum/posts', 'POST', {
        roomId,
        title: title.trim(),
        content: content.trim()
      });
      Alert.alert('Success', 'Your post has been shared to the forum!');
      navigation.navigate('Forum');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  if (checking || loading) {
    return (
      <View style={Layout.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={Typography.loadingText}>
          {checking ? 'Checking debate...' : 'Creating post...'}
        </Text>
      </View>
    );
  }

  if (!canShare) {
    return null;
  }

  return (
    <View style={Layout.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <Text style={Typography.forumTitle}>Share to Forum</Text>
      <Text style={Typography.forumSubtitle}>Share your debate experience with the community</Text>
      
      <TextInput
        style={InputStyles.default}
        placeholder="Post title..."
        placeholderTextColor={Colors.textSecondary}
        value={title}
        onChangeText={setTitle}
        maxLength={100}
      />
      
      <TextInput
        style={[InputStyles.default, Layout.forumContentInput]}
        placeholder="What did you learn? Any insights? (optional)"
        placeholderTextColor={Colors.textSecondary}
        value={content}
        onChangeText={setContent}
        multiline
        numberOfLines={6}
      />
      
      <View style={Layout.forumLogPreview}>
        <Text style={Typography.forumLogPreviewLabel}>📜 Debate Log included</Text>
        <Text style={Typography.forumLogPreviewText}>
          The full debate transcript will be attached to this post automatically.
        </Text>
      </View>
      
      <TouchableOpacity 
        style={[ButtonStyles.primary, !title.trim() && ButtonStyles.disabled]}
        onPress={handleSubmit}
        disabled={!title.trim() || loading}
      >
        <Text style={Typography.buttonText}>Share to Forum</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={ButtonStyles.logout}
        onPress={() => navigation.goBack()}
      >
        <Text style={Typography.logoutText}>Cancel</Text>
      </TouchableOpacity>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="History"
      />
    </View>
  );
}