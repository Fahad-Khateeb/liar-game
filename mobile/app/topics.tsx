// topics.tsx
import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { getTopics, setSelectedTopic } from '../services/api';
import { Colors, TopicsStyles } from './styles';
import { getCategoryColor } from './utils/categoryColors';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

interface Topic {
  _id: string;
  title: string;
  description: string;
  category: string;
}

export default function TopicsScreen({ navigation }: any) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const data = await getTopics();
      setTopics(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load topics');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTopic = async (topic: Topic) => {
    setSelectedId(topic._id);
    await setSelectedTopic(topic);
    console.log('Topic selected:', topic.title, 'Category:', topic.category);
    setTimeout(() => {
      navigation.goBack();
    }, 300);
  };

  const renderTopicCard = ({ item }: { item: Topic }) => (
    <TouchableOpacity
      style={[TopicsStyles.card, selectedId === item._id && TopicsStyles.cardSelected]}
      onPress={() => handleSelectTopic(item)}
    >
      <View style={[TopicsStyles.badge, { backgroundColor: getCategoryColor(item.category) }]}>
        <Text style={TopicsStyles.badgeText}>{item.category}</Text>
      </View>
      <Text style={TopicsStyles.title}>{item.title}</Text>
      <Text style={TopicsStyles.desc}>{item.description}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={TopicsStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={TopicsStyles.loadingText}>Loading topics...</Text>
      </View>
    );
  }

  return (
    <View style={TopicsStyles.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <FlatList
        data={topics}
        keyExtractor={(item) => item._id}
        renderItem={renderTopicCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={TopicsStyles.list}
      />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Topics"
      />
    </View>
  );
}