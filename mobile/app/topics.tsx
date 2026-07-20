import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { getTopics, setSelectedTopic } from '../services/api';
import { Layout, Typography, ButtonStyles, Colors } from './styles';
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
    console.log('Topic selected and saved:', topic.title);
    // Small delay to ensure storage is complete before navigation
    setTimeout(() => {
        navigation.goBack();
    }, 300);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'social': return Colors.categorySocial;
      case 'ethical': return Colors.categoryEthical;
      case 'technological': return Colors.categoryTechnological;
      case 'cultural': return Colors.categoryCultural;
      case 'political': return Colors.categoryPolitical;
      default: return Colors.primary;
    }
  };

  const renderTopicCard = ({ item }: { item: Topic }) => (
    <TouchableOpacity
      style={[ButtonStyles.card, selectedId === item._id && ButtonStyles.cardSelected]}
      onPress={() => handleSelectTopic(item)}>
      <View style={[ButtonStyles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
        <Text style={Typography.categoryText}>{item.category}</Text>
      </View>
      <Text style={Typography.cardTitle}>{item.title}</Text>
      <Text style={Typography.cardDescription}>{item.description}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={Layout.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={Typography.loadingText}>Loading topics...</Text>
      </View>
    );
  }

  return (
    <View style={Layout.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <Text style={Typography.title}>Choose a Topic</Text>
      <Text style={Typography.subtitle}>Select what you want to debate</Text>
      <FlatList
        data={topics}
        keyExtractor={(item) => item._id}
        renderItem={renderTopicCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={Layout.listContent}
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