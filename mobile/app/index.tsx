import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMe, getAuthToken, getSelectedTopic } from '../services/api';
import { Layout, Typography, ButtonStyles, Colors } from './styles';
import DurationPicker from './durationPicker';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

export default function HomeScreen({ navigation }: any) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [selectedDuration, setSelectedDuration] = useState(300);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSelectedTopic();
    }, [])
  );

  const checkAuth = async () => {
    const token = await getAuthToken();
    if (!token) {
      navigation.replace('Login');
      return;
    }
    try {
      const userData = await getMe();
      setUser(userData);
    } catch (error) {
      navigation.replace('Login');
    } finally {
      setLoading(false);
    }
  };

  const loadSelectedTopic = async () => {
    const topic = await getSelectedTopic();
    setSelectedTopic(topic);
  };

  const handleStartDebate = () => {
    if (!selectedTopic) {
      Alert.alert('No Topic', 'Please select a topic first.');
      navigation.navigate('Topics');
      return;
    }
    navigation.navigate('Matchmaking', {
      topic: selectedTopic,
      duration: selectedDuration,
    });
  };

  const handleSelectTopic = () => {
    navigation.navigate('Topics');
  };

  if (loading) {
    return (
      <View style={Layout.center}>
        <Text style={Typography.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={Layout.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />

      <Text style={Typography.welcome}>Welcome, {user?.username}!</Text>

      {selectedTopic && (
        <View style={Layout.selectedTopicContainer}>
          <Text style={Typography.selectedTopicLabel}>Current Topic:</Text>
          <Text style={Typography.selectedTopicTitle}>{selectedTopic.title}</Text>
        </View>
      )}

      <DurationPicker selectedDuration={selectedDuration} onSelectDuration={setSelectedDuration} />

      <TouchableOpacity style={ButtonStyles.primary} onPress={handleStartDebate}>
        <Text style={Typography.buttonText}>
          {selectedTopic ? 'Start Debate' : 'Select Topic First'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={ButtonStyles.secondary} onPress={handleSelectTopic}>
        <Text style={[Typography.buttonText, { color: Colors.primary }]}>
          {selectedTopic ? 'Change Topic' : 'Choose Topic'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={ButtonStyles.secondary} onPress={() => navigation.navigate('History')}>
        <Text style={[Typography.buttonText, { color: Colors.primary }]}>View History</Text>
      </TouchableOpacity>

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Home"
      />
    </View>
  );
}