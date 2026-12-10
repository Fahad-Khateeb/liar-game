// frontend/app/CreateForumPost.tsx
import React, { useEffect, useState } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Text } from '../components/Text';
import { apiRequest } from '../services/api';
import { Colors, CreatePostStyles } from '../styles';
import * as Clipboard from 'expo-clipboard';

type PostType = 0 | 1 | 2;

export default function CreateForumPostScreen({ route, navigation }: any) {
  const { conversation, postType: incomingType } = route.params ?? {};
  const type: PostType = incomingType ?? 2;
  const isLog = type !== 2 && !!conversation;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [fullLog, setFullLog] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(isLog);

  useEffect(() => {
    if (!isLog) return;
    (async () => {
      try {
        const data = await apiRequest(`/api/forum/posts/check/${conversation.roomId}`, 'GET');
        if (data.exists) {
          Alert.alert('Already Shared', 'This conversation has already been posted.');
          navigation.goBack();
          return;
        }
        const text = conversation.messages
          .map((m: any) => {
            const t = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return m.userId === 'system' ? `[${t}] ${m.text}` : `[${t}] ${m.username}: ${m.text}`;
          })
          .join('\n');
        setFullLog(text);
        setChecking(false);
      } catch {
        Alert.alert('Error', 'Failed to check conversation status');
        navigation.goBack();
      }
    })();
  }, [isLog]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }
    setLoading(true);
    try {
      const payload: any = {
        title: title.trim(),
        content: content.trim(),
        type,
      };

      if (isLog) {
        payload.roomId = conversation.roomId;
        payload.log = [
          conversation.topic?.id ?? 0,
          conversation.elapsedTime ?? 0,
          conversation.participants ?? [],
          (conversation.messages ?? []).map((m: any) => [
            m.userId,
            m.username,
            m.text,
            new Date(m.timestamp).getTime(),
          ]),
        ];
      }

      const response = await apiRequest('/api/forum/posts', 'POST', payload);
      Alert.alert('✅ Success', 'Your post has been published!');
      navigation.replace('ForumPost', { postId: response._id });
    } catch (error: any) {
      if (error.message?.includes('Already shared') && isLog) {
        const check = await apiRequest(`/api/forum/posts/check/${conversation.roomId}`, 'GET');
        if (check.exists && check.postId) {
          Alert.alert('Already Published', 'Navigating to existing post.');
          navigation.replace('ForumPost', { postId: check.postId });
          return;
        }
      }
      Alert.alert('❌ Error', error.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  if (checking || loading) {
    return (
      <View style={CreatePostStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={CreatePostStyles.loadingText}>{checking ? 'Checking...' : 'Publishing...'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={CreatePostStyles.container}>
        <Text style={CreatePostStyles.title}>{isLog ? 'Share Log' : 'New Post'}</Text>

        {isLog && conversation.topic && (
          <View style={CreatePostStyles.infoBox}>
            <Text style={CreatePostStyles.infoLabel}>📜 {type === 0 ? 'Challenge' : 'Classic'} Topic</Text>
            <Text style={[CreatePostStyles.infoTitle, { color: Colors.getCategoryColor(conversation.topic.category) }]}>
              {conversation.topic.title}
            </Text>
            <Text style={CreatePostStyles.infoMeta}>
              Participants: {conversation.participants.map((p: any) => p.username).join(', ')}
            </Text>
            <Text style={CreatePostStyles.infoMeta}>
              Mode: {type === 0 ? '🎯 Challenge' : '💬 Classic'}
            </Text>
          </View>
        )}

        <TextInput
          style={CreatePostStyles.input}
          placeholder="Post title..."
          placeholderTextColor={Colors.textSecondary}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        <TextInput
          style={[CreatePostStyles.input, CreatePostStyles.inputContent]}
          placeholder="What's on your mind? (optional)"
          placeholderTextColor={Colors.textSecondary}
          value={content}
          onChangeText={setContent}
          multiline
          numberOfLines={6}
        />

        {isLog && fullLog && (
          <View style={CreatePostStyles.logBox}>
            <Text style={CreatePostStyles.logLabel}>📜 Conversation Log included</Text>
            <TouchableOpacity
              style={CreatePostStyles.previewBtn}
              onPress={() =>
                Alert.alert('📜 Conversation Log', fullLog, [
                  { text: 'Copy', onPress: async () => { await Clipboard.setStringAsync(fullLog); Alert.alert('Copied!'); } },
                  { text: 'OK' },
                ])
              }
            >
              <Text style={CreatePostStyles.previewBtnText}>👁️ Preview Log</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[CreatePostStyles.btn, !title.trim() && CreatePostStyles.disabled]}
          onPress={handleSubmit}
          disabled={!title.trim() || loading}
        >
          <Text style={CreatePostStyles.btnText}>{isLog ? 'Share to Forum' : 'Publish Post'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={CreatePostStyles.btnCancel} onPress={() => navigation.goBack()}>
          <Text style={CreatePostStyles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}