// frontend/app/Auth.tsx
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Text } from '../components/Text';
import { login as apiLogin, register as apiRegister } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Colors, AuthStyles } from '../styles';

export default function AuthScreen({ navigation }: any) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const isLogin = mode === 'login';

  const handleSubmit = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!isLogin) {
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }
      if (password.length < 4) {
        Alert.alert('Error', 'Password must be at least 4 characters');
        return;
      }
    }

    setLoading(true);
    try {
      const data = isLogin 
        ? await apiLogin(username, password)
        : await apiRegister(username, password);

      if (data.token && data.user) {
        await login(data.token, { id: data.user.id, username: data.user.username });
        setTimeout(() => {
          navigation.replace('Home');
        }, 100);
      }
    } catch (error: any) {
      Alert.alert(isLogin ? 'Login Failed' : 'Registration Failed', error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(isLogin ? 'register' : 'login');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <View style={AuthStyles.container}>
      <Text style={AuthStyles.title}>Liar Game</Text>
      <Text style={AuthStyles.subtitle}>
        {isLogin ? 'Train Your Critical Thinking' : 'Create Account'}
      </Text>
      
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

        {!isLogin && (
          <TextInput
            style={AuthStyles.input}
            placeholder="Confirm Password"
            placeholderTextColor={Colors.textSecondary}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        )}
        
        <TouchableOpacity 
          style={[AuthStyles.btn, loading && { opacity: 0.6 }]}
          onPress={handleSubmit} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.text} />
          ) : (
            <Text style={AuthStyles.btnText}>{isLogin ? 'Login' : 'Register'}</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity style={AuthStyles.linkWrap} onPress={toggleMode}>
          <Text style={AuthStyles.link}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}