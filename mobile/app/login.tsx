// mobile/app/login.tsx
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Text } from '../app/components/Text';
import { login as apiLogin } from '../services/api';
import { useAuth } from './context/AuthContext';
import { Colors, AuthStyles } from './styles';

export default function LoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const data = await apiLogin(username, password);
      if (data.token && data.user) {
        await login(data.token, { id: data.user.id, username: data.user.username });
        // Delay navigation to ensure navigation container is ready
        setTimeout(() => {
          navigation.replace('Home');
        }, 100);
      }
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={AuthStyles.container}>
      <Text style={AuthStyles.title}>Liar Game</Text>
      <Text style={AuthStyles.subtitle}>Train Your Critical Thinking</Text>
      
      <View style={AuthStyles.form}>
        <TextInput
          style={AuthStyles.input}
          placeholder="Username"
          placeholderTextColor={Colors.textSecondary}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        
        <TextInput
          style={AuthStyles.input}
          placeholder="Password"
          placeholderTextColor={Colors.textSecondary}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        
        <TouchableOpacity 
          style={[AuthStyles.btn, loading && { opacity: 0.6 }]}
          onPress={handleLogin} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.text} />
          ) : (
            <Text style={AuthStyles.btnText}>Login</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity style={AuthStyles.linkWrap} onPress={() => navigation.navigate('Register')}>
          <Text style={AuthStyles.link}>Don't have an account? Register</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}