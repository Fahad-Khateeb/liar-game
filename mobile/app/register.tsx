import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { register, setAuthToken } from '../services/api';
import { useAuth } from './context/AuthContext';
import { Layout, Typography, ButtonStyles, InputStyles, Colors } from './styles';

export default function RegisterScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { refreshAuth } = useAuth();

  const handleRegister = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (password.length < 4) {
      Alert.alert('Error', 'Password must be at least 4 characters');
      return;
    }
    setLoading(true);
    try {
      const data = await register(username, password);
      await setAuthToken(data.token);
      await refreshAuth();
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={Layout.container}>
      <Text style={Typography.title}>Liar Game</Text>
      <Text style={Typography.subtitle}>Create Account</Text>
      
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
      
      <TextInput
        style={InputStyles.default}
        placeholder="Confirm Password"
        placeholderTextColor={Colors.textSecondary}
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      
      <TouchableOpacity style={ButtonStyles.primary} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.text} /> : <Text style={Typography.buttonText}>Register</Text>}
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={Typography.linkText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}