import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Image } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList } from '../navigation/types';
import { apiClient } from '../services/api';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

export const AuthScreen = ({ navigation }: Props) => {
  const { setAuth } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [profileImage, setProfileImage] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleImageSelection = () => {
    Alert.alert(
      'Profile Picture',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: () => setTimeout(pickImageFromCamera, 100) },
        { text: 'Choose from Gallery', onPress: () => setTimeout(pickImageFromGallery, 100) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const pickImageFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Gallery permission is required to choose a photo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'] as any,
        allowsEditing: false,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0].base64) {
        setProfileImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (e: any) {
      Alert.alert('Error picking gallery image', e.message);
    }
  };

  const pickImageFromCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take a photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'] as any,
        allowsEditing: false,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0].base64) {
        setProfileImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (e: any) {
      Alert.alert('Error picking camera image', e.message);
    }
  };

  const isValidEmail = (emailStr: string) => /\S+@\S+\.\S+/.test(emailStr);

  const isFormValid = isLogin 
    ? isValidEmail(email) && password.length >= 6
    : firstName.trim().length > 0 && lastName.trim().length > 0 && isValidEmail(email) && password.length >= 6;

  const handleSubmit = async () => {
    if (!isFormValid) return;

    setIsLoading(true);
    try {
      let response;
      if (isLogin) {
        response = await apiClient.post('/auth/login', { email, password });
      } else {
        response = await apiClient.post('/auth/register', { email, password, firstName, lastName, profileImage });
      }
      
      const { token, data: user } = response.data;
      setAuth(token, user);
      navigation.replace('Dashboard');
    } catch (error: any) {
      Alert.alert('Authentication Failed', error.response?.data?.error || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.container}>
        
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#1C1C1E" />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
          <Text style={styles.subtitle}>
            {isLogin ? 'Log in to track your expenses.' : 'Sign up to start saving today.'}
          </Text>
        </View>

        <View style={styles.form}>
          {!isLogin && (
            <>
              <TouchableOpacity style={styles.avatarPicker} onPress={handleImageSelection}>
                {profileImage ? (
                  <Image source={{ uri: profileImage }} style={styles.avatarPreview} />
                ) : (
                  <LinearGradient 
                    colors={['#00E5FF', '#D500F9']} 
                    style={styles.avatarPlaceholder}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name="camera" size={32} color="#FFF" />
                    <Text style={styles.avatarText}>Add Photo</Text>
                  </LinearGradient>
                )}
              </TouchableOpacity>

              <View style={styles.row}>
                <TextInput style={[styles.input, styles.halfInput]} placeholder="First Name" placeholderTextColor="#8E8E93" value={firstName} onChangeText={setFirstName} />
                <TextInput style={[styles.input, styles.halfInput]} placeholder="Last Name" placeholderTextColor="#8E8E93" value={lastName} onChangeText={setLastName} />
              </View>
            </>
          )}

          <TextInput 
            style={styles.input} 
            placeholder="Email Address" 
            placeholderTextColor="#8E8E93"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email} 
            onChangeText={setEmail} 
          />
          
          <View style={styles.passwordContainer}>
            <TextInput 
              style={styles.passwordInput} 
              placeholder="Password (min 6 chars)" 
              placeholderTextColor="#8E8E93"
              secureTextEntry={!showPassword}
              value={password} 
              onChangeText={setPassword} 
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
              <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={22} color="#8E8E93" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={handleSubmit} disabled={!isFormValid || isLoading} style={{ marginTop: 10 }}>
            {isFormValid ? (
              <LinearGradient 
                colors={['#00E5FF', '#D500F9']} 
                start={{ x: 0, y: 0 }} 
                end={{ x: 1, y: 1 }} 
                style={styles.primaryButton}
              >
                {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryButtonText}>{isLogin ? 'Log In' : 'Sign Up'}</Text>}
              </LinearGradient>
            ) : (
              <View style={styles.disabledButton}>
                <Text style={styles.disabledButtonText}>{isLogin ? 'Log In' : 'Sign Up'}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.toggleButton} onPress={() => setIsLogin(!isLogin)}>
            <Text style={styles.toggleText}>
              {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FB',
    padding: 24,
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 24,
    zIndex: 10,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 8,
    fontWeight: '500',
  },
  form: {
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  passwordInput: {
    flex: 1,
    padding: 18,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
  },
  eyeIcon: {
    padding: 16,
  },
  halfInput: {
    flex: 1,
  },
  primaryButton: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  disabledButton: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: '#E5E5EA',
  },
  disabledButtonText: {
    color: '#8E8E93',
    fontSize: 18,
    fontWeight: '800',
  },
  toggleButton: {
    padding: 16,
    alignItems: 'center',
  },
  toggleText: {
    color: '#D500F9',
    fontSize: 15,
    fontWeight: '700',
  },
  avatarPicker: {
    alignSelf: 'center',
    marginBottom: 10,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  avatarPreview: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#00E5FF',
  },
  avatarText: {
    fontSize: 12,
    color: '#FFF',
    marginTop: 4,
    fontWeight: '700',
  },
});
