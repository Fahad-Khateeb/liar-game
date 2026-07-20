import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { login, setAuthToken } from '../services/api';
import { useAuth } from './context/AuthContext';
import { Layout, Typography, ButtonStyles, InputStyles, Colors } from './styles';

export default function LoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { refreshAuth } = useAuth();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      const data = await login(username, password);
      await setAuthToken(data.token);
      await refreshAuth();
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={Layout.container}>
      <Text style={Typography.title}>Liar Game</Text>
      <Text style={Typography.subtitle}>Train Your Critical Thinking</Text>
      
      <TextInput
        style={InputStyles.default}
        placeholder="Username"
        placeholderTextColor={Colors.textSecondary}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      
      <TextInput
        style={InputStyles.default}
        placeholder="Password"
        placeholderTextColor={Colors.textSecondary}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      
      <TouchableOpacity style={ButtonStyles.primary} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.text} /> : <Text style={Typography.buttonText}>Login</Text>}
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={Typography.linkText}>Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}