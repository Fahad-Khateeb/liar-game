// createForumPost.tsx
import React, { useEffect, useState } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Text } from '../app/components/Text';
import { apiRequest } from '../services/api';
import { getConversation } from '../services/localStorage';
import { Colors, CreatePostStyles } from './styles';
import { getCategoryColor } from './utils/categoryColors';
import * as Clipboard from 'expo-clipboard';

type PostType = 'classic' | 'general' | 'challenge';

export default function CreateForumPostScreen({ route, navigation }: any) {
  const { roomId, participants, topic, postType = 'general', mode } = route.params || {};
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [fullLog, setFullLog] = useState('');
  const [selectedType, setSelectedType] = useState<PostType>(postType);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [canShare, setCanShare] = useState(false);

  const isConversationPost = selectedType === 'classic' || selectedType === 'challenge';

  useEffect(() => {
    if (mode === 'challenge') {
      setSelectedType('challenge');
    } else if (mode === 'classic') {
      setSelectedType('classic');
    } else if (roomId && postType) {
      setSelectedType(postType);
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
      case 'classic': return '💬 Classic Debate';
      case 'challenge': return '🎯 Challenge';
      case 'general': return '💬 General Discussion';
      default: return 'General';
    }
  };

  const getTypeDescription = (type: PostType): string => {
    switch (type) {
      case 'classic': return 'Share a classic debate log with the community';
      case 'challenge': return 'Share a challenge log with the community';
      case 'general': return 'Start a general discussion topic';
      default: return '';
    }
  };

  const loadLog = async () => {
    const log = await getConversation(roomId);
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
      const typeMap: Record<PostType, number> = {
        general: 0,
        classic: 1,
        challenge: 2
      };

      const payload: any = {
        title: title.trim(),
        content: content.trim(),
        type: typeMap[selectedType],
      };

      if (roomId && (selectedType === 'classic' || selectedType === 'challenge')) {
        const log = await getConversation(roomId);
        if (!log) {
          Alert.alert('Error', 'Conversation log not found');
          setLoading(false);
          return;
        }
        
        payload.roomId = roomId;
        payload.log = [
          log.topicId || 0,  // ✅ Use topicId directly (not topic?.id)
          log.duration || 0,
          log.participants || [],
          (log.messages || []).map((m: any) => [
            m.userId,
            m.username,
            m.text,
            new Date(m.timestamp).getTime()
          ])
        ];
      } else {
        payload.roomId = `general_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      }

      const response = await apiRequest('/api/forum/posts', 'POST', payload);
      const postId = response._id || response.post?._id || response.id;
      
      Alert.alert('✅ Success', 'Your post has been published!');
      navigation.navigate('ForumPost', { postId });
    } catch (error: any) {
      console.error('❌ Publish error:', error);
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
          {isConversationPost ? 'Share Log' : 'New Post'}
        </Text>

        {!mode && (
          <View style={CreatePostStyles.typeSelector}>
            {['general', 'classic', 'challenge'].map((type) => {
              const isDisabled = (type === 'classic' || type === 'challenge') && !roomId;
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
                      Alert.alert('Not Available', 'Logs can only be shared from history.');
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
        )}

        <Text style={CreatePostStyles.subtitle}>
          {getTypeDescription(selectedType)}
        </Text>

        {isConversationPost && roomId && topic && (
          <View style={CreatePostStyles.infoBox}>
            <Text style={CreatePostStyles.infoLabel}>📜 {selectedType === 'challenge' ? 'Challenge' : 'Classic'} Topic</Text>
            <Text style={[CreatePostStyles.infoTitle, { color: getCategoryColor(topic?.category) }]}>
              {topic?.title || 'Unknown Topic'}
            </Text>
            <Text style={CreatePostStyles.infoMeta}>
              Participants: {participants?.map((p: any) => p.username).join(', ')}
            </Text>
            <Text style={CreatePostStyles.infoMeta}>
              Mode: {mode === 'challenge' ? '🎯 Challenge' : '💬 Classic'}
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