// mobile/app/register.tsx
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Text } from '../app/components/Text';
import { register as apiRegister } from '../services/api';
import { useAuth } from '../app/context/AuthContext';
import { Colors, AuthStyles } from './styles';

export default function RegisterScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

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
      const data = await apiRegister(username, password);
      if (data.token && data.user) {
        await login(data.token, { id: data.user.id, username: data.user.username });
        setTimeout(() => {
          navigation.replace('Home');
        }, 100);
      }
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={AuthStyles.container}>
      <Text style={AuthStyles.title}>Liar Game</Text>
      <Text style={AuthStyles.subtitle}>Create Account</Text>
      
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
        
        <TextInput
          style={AuthStyles.input}
          placeholder="Confirm Password"
          placeholderTextColor={Colors.textSecondary}
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        
        <TouchableOpacity 
          style={[AuthStyles.btn, loading && { opacity: 0.6 }]}
          onPress={handleRegister} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.text} />
          ) : (
            <Text style={AuthStyles.btnText}>Register</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity style={AuthStyles.linkWrap} onPress={() => navigation.navigate('Login')}>
          <Text style={AuthStyles.link}>Already have an account? Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}