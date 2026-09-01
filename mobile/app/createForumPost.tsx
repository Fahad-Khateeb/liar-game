// createForumPost.tsx
import React, { useEffect, useState } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Text } from '../app/components/Text';
import { apiRequest } from '../services/api';
import { getConversationLog } from '../services/localStorage';
import { Colors, CreatePostStyles } from './styles';
import { getCategoryColor } from './utils/categoryColors';
import * as Clipboard from 'expo-clipboard';

type PostType = 'conversation' | 'general' | 'challenge';

export default function CreateForumPostScreen({ route, navigation }: any) {
  const { roomId, participants, topic, postType = 'general', mode } = route.params || {};
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [fullLog, setFullLog] = useState('');
  const [selectedType, setSelectedType] = useState<PostType>(postType);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [canShare, setCanShare] = useState(false);

  const isConversationPost = selectedType === 'conversation';
    
  // If mode is 'challenge', set type to 'challenge'
  useEffect(() => {
    if (mode === 'challenge') {
      setSelectedType('challenge');
    } else if (roomId && postType === 'conversation') {
      setSelectedType('conversation');
    }
  }, [mode, roomId, postType]);

  useEffect(() => {
    if (roomId && isConversationPost) {
      checkIfShareable();
      loadLog();
    } else {
      setChecking(false);
      setCanShare(true);
    }
  }, [roomId, isConversationPost]);

  const getTypeLabel = (type: PostType): string => {
    switch (type) {
      case 'conversation': return '🎯 Conversation Log';
      case 'general': return '💬 General Discussion';
      case 'challenge': return '🏆 Challenge';
      default: return 'General';
    }
  };

  const getTypeDescription = (type: PostType): string => {
    switch (type) {
      case 'conversation': return 'Share a conversation log with the community';
      case 'general': return 'Start a general discussion topic';
      case 'challenge': return 'Challenge mode conversation (coming soon)';
      default: return '';
    }
  };

  const loadLog = async () => {
    const log = await getConversationLog(roomId);
    if (log) {
      const logText = log.messages.map((m: any) => {
        const time = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return m.userId === 'system' 
          ? `[${time}] ${m.text}`
          : `[${time}] ${m.username}: ${m.text}`;
      }).join('\n');
      setFullLog(logText);
    }
  };

  const checkIfShareable = async () => {
    try {
      const data = await apiRequest(`/api/forum/posts/check/${roomId}`, 'GET');
      if (data.exists) {
        Alert.alert('Already Shared', 'This conversation has already been posted to the forum.');
        navigation.goBack();
      } else {
        setCanShare(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to check conversation status');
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
    const payload: any = {
      title: title.trim(),
      content: content.trim(),
      type: selectedType,
    };

    // ✅ Only include conversationLog for conversation posts
    if (selectedType === 'conversation' && roomId) {
      const log = await getConversationLog(roomId);
      if (!log) {
        Alert.alert('Error', 'Conversation log not found locally');
        setLoading(false);
        return;
      }
      payload.roomId = roomId;
      payload.conversationLog = {
        topic: log.topic,
        participants: log.participants,
        duration: log.duration
      };
    } else {
      // ✅ For general posts, generate roomId and DON'T send conversationLog
      payload.roomId = `general_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      // ✅ Do NOT include conversationLog for general posts
    }

    console.log('📤 Sending payload:', JSON.stringify(payload, null, 2));

    await apiRequest('/api/forum/posts', 'POST', payload);
    Alert.alert('✅ Success', 'Your post has been published!');
    navigation.navigate('Forum');
  } catch (error: any) {
    console.error('❌ Error:', error);
    Alert.alert('❌ Error', error.message || 'Failed to create post');
  } finally {
    setLoading(false);
  }
};

  if (checking || loading) {
    return (
      <View style={CreatePostStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={CreatePostStyles.loadingText}>
          {checking ? 'Checking conversation...' : 'Creating post...'}
        </Text>
      </View>
    );
  }

  if (!canShare) {
    return null;
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={CreatePostStyles.container}>
        <Text style={CreatePostStyles.title}>
          {isConversationPost ? 'Share Conversation Log' : 'New Post'}
        </Text>

        {/* Post Type Selector */}
        <View style={CreatePostStyles.typeSelector}>
          {['general', 'challenge', 'conversation'].map((type) => {
            const isDisabled = type === 'conversation' && !roomId;
            return (
              <TouchableOpacity
                key={type}
                style={[
                  CreatePostStyles.typeBtn,
                  selectedType === type && CreatePostStyles.typeBtnActive,
                  isDisabled && CreatePostStyles.typeBtnDisabled
                ]}
                onPress={() => {
                  if (isDisabled) {
                    Alert.alert('Not Available', 'Conversation logs can only be shared from history.');
                    return;
                  }
                  setSelectedType(type as PostType);
                }}
              >
                <Text style={[
                  CreatePostStyles.typeBtnText,
                  selectedType === type && CreatePostStyles.typeBtnTextActive,
                  isDisabled && CreatePostStyles.typeBtnTextDisabled
                ]}>
                  {getTypeLabel(type as PostType)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={CreatePostStyles.subtitle}>
          {getTypeDescription(selectedType)}
        </Text>

        {/* Conversation Info (only for conversation posts) */}
        {isConversationPost && roomId && topic && (
          <View style={CreatePostStyles.infoBox}>
            <Text style={CreatePostStyles.infoLabel}>📜 Conversation Topic</Text>
            <Text style={[CreatePostStyles.infoTitle, { color: getCategoryColor(topic?.category) }]}>
              {topic?.title || 'Unknown Topic'}
            </Text>
            <Text style={CreatePostStyles.infoMeta}>
              Participants: {participants?.map((p: any) => p.username).join(', ')}
            </Text>
            <Text style={CreatePostStyles.infoMeta}>
              Log will be attached automatically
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

        {isConversationPost && fullLog && (
          <View style={CreatePostStyles.logBox}>
            <Text style={CreatePostStyles.logLabel}>📜 Conversation Log included</Text>
            <Text style={CreatePostStyles.logText}>
              The full conversation transcript will be attached to this post automatically.
            </Text>
            <TouchableOpacity 
              style={CreatePostStyles.previewBtn}
              onPress={() => {
                Alert.alert('📜 Conversation Log', fullLog, [
                  { 
                    text: 'Copy', 
                    onPress: async () => {
                      await Clipboard.setStringAsync(fullLog);
                      Alert.alert('Copied!', 'Conversation log copied to clipboard.');
                    }
                  },
                  { text: 'OK' }
                ]);
              }}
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
          <Text style={CreatePostStyles.btnText}>
            {isConversationPost ? 'Share to Forum' : 'Publish Post'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={CreatePostStyles.btnCancel}
          onPress={() => navigation.goBack()}
        >
          <Text style={CreatePostStyles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}