// frontend/app/components/ChatView.tsx
import React, { forwardRef, useImperativeHandle, useRef, useState, useEffect } from 'react';
import { View, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { Text } from './Text';
import { Colors } from '../styles/colors';
import { Message, Props, ChatViewHandle } from '../types';

export const ChatView = forwardRef<ChatViewHandle, Props>(({ roomId, userId, username, socket, styles }, ref) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [opponentTyping, setOpponentTyping] = useState(false);
  const listRef = useRef<FlatList>(null);

  useImperativeHandle(ref, () => ({
    getMessages: () => messages,
    setMessages: (msgs) => setMessages(msgs),
  }));

  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (msg: Message) => {
      setMessages(prev => [...prev, msg]);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    };
    const onSystemMessage = (msg: Message) => {
      setMessages(prev => [...prev, msg]);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    };
    const onUserTyping = ({ isTyping }: { isTyping: boolean }) => setOpponentTyping(isTyping);

    socket.on('newMessage', onNewMessage);
    socket.on('systemMessage', onSystemMessage);
    socket.on('userTyping', onUserTyping);

    return () => {
      socket.off('newMessage', onNewMessage);
      socket.off('systemMessage', onSystemMessage);
      socket.off('userTyping', onUserTyping);
    };
  }, [socket]);

  const sendMessage = () => {
    if (!socket || !inputText.trim()) return;
    const msg: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      userId,
      username,
      timestamp: new Date(),
    };
    socket.emit('sendMessage', { roomId, message: msg });
    setMessages(prev => [...prev, msg]);
    setInputText('');
    socket.emit('typing', { roomId, isTyping: false });
    setIsTyping(false);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleTextChange = (text: string) => {
    setInputText(text);
    const typing = text.length > 0;
    if (typing !== isTyping) {
      setIsTyping(typing);
      socket?.emit('typing', { roomId, isTyping: typing });
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    if (item.userId === 'system') {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessageText}>{item.text}</Text>
        </View>
      );
    }
    const isOwn = item.userId === userId;
    return (
      <View style={[styles.msgWrapper, isOwn ? styles.msgOwn : styles.msgOpp]}>
        <View style={[styles.msgBubble, isOwn ? styles.msgBubbleOwn : styles.msgBubbleOpp]}>
          <View style={styles.msgMeta}>
            <Text style={styles.msgUsername}>{isOwn ? 'You' : item.username}</Text>
            <Text style={styles.msgTime}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
          <Text style={styles.msgText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={listRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item, i) => item.id || `msg-${i}`}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />
      {opponentTyping && (
        styles.typingBox
          ? <View style={styles.typingBox}><Text style={styles.typingIndicator}>Opponent is typing...</Text></View>
          : <Text style={styles.typingIndicator}>Opponent is typing...</Text>
      )}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type..."
          placeholderTextColor={Colors.textSecondary}
          value={inputText}
          onChangeText={handleTextChange}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!inputText.trim()}
        >
          <Text style={styles.sendBtnText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});