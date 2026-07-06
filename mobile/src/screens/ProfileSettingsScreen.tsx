import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, Image, Platform, KeyboardAvoidingView, SafeAreaView, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore, CurrencyCode, CURRENCY_SYMBOLS } from '../store/useSettingsStore';
import { apiClient } from '../services/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileSettings'>;

export const ProfileSettingsScreen = ({ navigation }: Props) => {
  const { user, token, updateUser, logout } = useAuthStore();
  const { currency, setCurrency } = useSettingsStore();
  
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [password, setPassword] = useState('');
  const [profileImage, setProfileImage] = useState<string>(user?.profileImage || '');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const hasChanges = 
    firstName !== (user?.firstName || '') ||
    lastName !== (user?.lastName || '') ||
    password.length > 0 ||
    profileImage !== (user?.profileImage || '');

  const handleLogout = () => {
    logout();
    navigation.reset({ index: 0, routes: [{ name: 'Landing' }] });
  };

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

  const handleSave = async () => {
    if (!hasChanges) return;
    
    setIsLoading(true);
    try {
      const payload: any = { firstName, lastName };
      if (password) payload.password = password;
      if (profileImage !== user?.profileImage) payload.profileImage = profileImage;

      const response = await apiClient.put('/auth/profile', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      updateUser(response.data.data);
      setPassword('');
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.container}>
        
        {/* Header */}
        <LinearGradient 
          colors={['#00E5FF', '#D500F9']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.headerGradient}
        >
          <SafeAreaView>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={28} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Profile Settings</Text>
              <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                <Ionicons name="log-out-outline" size={28} color="#FFF" />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Avatar Upload */}
          <TouchableOpacity style={styles.avatarContainer} onPress={handleImageSelection}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatarImage} />
            ) : (
              <LinearGradient 
                colors={['#00E5FF', '#D500F9']} 
                style={styles.avatarFallback}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.avatarFallbackText}>
                  {firstName ? firstName.charAt(0).toUpperCase() : '?'}
                </Text>
              </LinearGradient>
            )}
            <View style={styles.editIconBadge}>
              <Ionicons name="camera" size={14} color="#FFF" />
            </View>
          </TouchableOpacity>

          <View style={styles.formGroup}>
            <Text style={styles.label}>First Name</Text>
            <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Last Name</Text>
            <TextInput style={styles.input} value={lastName} onChangeText={setLastName} />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>New Password (Optional)</Text>
            <View style={styles.passwordContainer}>
              <TextInput 
                style={styles.passwordInput} 
                secureTextEntry={!showPassword} 
                placeholder="Leave blank to keep current"
                placeholderTextColor="#C7C7CC"
                value={password} 
                onChangeText={setPassword} 
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={22} color="#8E8E93" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Default Currency</Text>
            <View style={styles.currencyRow}>
              {(['USD', 'INR', 'EUR', 'GBP', 'JPY'] as CurrencyCode[]).map((code) => {
                const isActive = currency === code;
                return (
                  <TouchableOpacity 
                    key={code} 
                    onPress={() => setCurrency(code)}
                  >
                    {isActive ? (
                      <LinearGradient 
                        colors={['#00E5FF', '#D500F9']} 
                        style={styles.currencyChipActive}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      >
                        <Text style={styles.currencyChipTextActive}>
                          {code} ({CURRENCY_SYMBOLS[code]})
                        </Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.currencyChip}>
                        <Text style={styles.currencyChipText}>
                          {code} ({CURRENCY_SYMBOLS[code]})
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity 
            onPress={handleSave} 
            disabled={!hasChanges || isLoading} 
            style={{ marginTop: 20 }}
          >
            {hasChanges ? (
              <LinearGradient 
                colors={['#00E5FF', '#D500F9']} 
                start={{ x: 0, y: 0 }} 
                end={{ x: 1, y: 1 }} 
                style={styles.primaryButton}
              >
                {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryButtonText}>Save Changes</Text>}
              </LinearGradient>
            ) : (
              <View style={styles.disabledButton}>
                <Text style={styles.disabledButtonText}>Save Changes</Text>
              </View>
            )}
          </TouchableOpacity>
        </ScrollView>

      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FB',
  },
  headerGradient: {
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    paddingBottom: 20,
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  backButton: {
    padding: 4,
  },
  logoutButton: {
    padding: 4,
  },
  content: {
    padding: 10,
    paddingBottom: 10,
  },
  avatarContainer: {
    alignSelf: 'center',
    marginBottom: 32,
    position: 'relative',
    marginTop: 10,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#00E5FF',
  },
  avatarFallback: {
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
  avatarFallbackText: {
    fontSize: 40,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#1C1C1E',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
  },
  eyeIcon: {
    padding: 16,
  },
  currencyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  currencyChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F2F2F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 5,
    elevation: 1,
  },
  currencyChipActive: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  currencyChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E8E93',
  },
  currencyChipTextActive: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  primaryButton: {
    paddingVertical: 20,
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
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: '#E5E5EA',
  },
  disabledButtonText: {
    color: '#8E8E93',
    fontSize: 18,
    fontWeight: '800',
  },
});
