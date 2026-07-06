import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert, Platform, SafeAreaView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTransactionStore } from '../store/useTransactionStore';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { LinearGradient } from 'expo-linear-gradient';

export const CameraScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const { processReceipt, isLoading, error } = useTransactionStore();

  const requestPermissions = async () => {
    const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
    const libraryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus.status !== 'granted' || libraryStatus.status !== 'granted') {
      Alert.alert('Permissions Required', 'We need camera and photo library access to scan receipts.');
      return false;
    }
    return true;
  };

  const handleCaptureReceipt = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'] as any,
      allowsEditing: false, 
      quality: 0.8, 
      base64: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePickFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'] as any,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const submitForProcessing = async () => {
    if (!imageUri) return;
    
    const result = await processReceipt(imageUri, 'image/jpeg');
    
    if (result) {
      setImageUri(null); 
      navigation.replace('TransactionReview', { id: result.offlineId || result._id as string });
    } else {
      Alert.alert('Error', error || 'Failed to process the receipt.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.appIconMock}>
            <Ionicons name="wallet" size={16} color="#FFF" />
          </View>
          <Text style={styles.appTitle}>Wallet <Text style={styles.aiText}>AI</Text></Text>
        </View>
        <Text style={styles.screenTitle}>Scan Receipt</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Viewfinder Area */}
      <View style={styles.viewfinderContainer}>
        {/* Status Bar */}
        <View style={styles.statusRow}>
          <Ionicons name="flash" size={18} color="#FFF" />
          <Text style={styles.statusText}>{imageUri ? 'Ready to parse' : 'Searching for receipt...'}</Text>
          <TouchableOpacity onPress={() => setImageUri(null)}>
            <Text style={styles.doneText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.previewBox}>
          {imageUri ? (
            <>
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
              {/* Fake AI Scanner overlay for aesthetic */}
              {isLoading && (
                <View style={styles.scannerOverlay}>
                  <LinearGradient 
                    colors={['rgba(0,229,255,0)', 'rgba(213,0,249,0.5)', 'rgba(0,229,255,0)']} 
                    style={styles.scannerLine} 
                  />
                </View>
              )}
            </>
          ) : (
            <View style={styles.cameraPlaceholder}>
              <Ionicons name="scan-outline" size={80} color="rgba(255,255,255,0.2)" />
              <Text style={styles.placeholderInstruction}>Position receipt within frame</Text>
            </View>
          )}
          
          {/* AI Glowing Corners */}
          <View style={[styles.corner, styles.tl]} />
          <View style={[styles.corner, styles.tr]} />
          <View style={[styles.corner, styles.bl]} />
          <View style={[styles.corner, styles.br]} />
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.bottomBar}>
        {!imageUri ? (
          <>
            <TouchableOpacity style={styles.iconBtn} onPress={handlePickFromGallery}>
              <Ionicons name="images" size={28} color="#FFF" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.shutterBtnOuter} onPress={handleCaptureReceipt}>
              <View style={styles.shutterBtnInner} />
            </TouchableOpacity>

            <View style={{ width: 28 }} /> 
          </>
        ) : (
          <View style={styles.processContainer}>
            {isLoading ? (
              <View style={styles.loadingWrapper}>
                <ActivityIndicator size="small" color="#00E5FF" />
                <Text style={styles.loadingText}>Extracting Data...</Text>
              </View>
            ) : (
              <TouchableOpacity onPress={submitForProcessing}>
                <LinearGradient 
                  colors={['#007AFF', '#00E5FF']} 
                  start={{ x: 0, y: 0 }} 
                  end={{ x: 1, y: 0 }} 
                  style={styles.processBtn}
                >
                  <Text style={styles.processBtnText}>Process Receipt</Text>
                  <Ionicons name="receipt" size={20} color="#FFF" style={{ marginLeft: 8 }} />
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111', // Very dark gray/black
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    paddingBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appIconMock: {
    backgroundColor: '#007AFF',
    padding: 4,
    borderRadius: 8,
    marginRight: 8,
  },
  appTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  aiText: {
    color: '#00E5FF',
  },
  screenTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    zIndex: -1,
  },
  closeBtn: {
    padding: 4,
  },
  viewfinderContainer: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 24,
    overflow: 'hidden',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  statusText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 10,
    flex: 1,
  },
  doneText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  previewBox: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#000',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderInstruction: {
    color: 'rgba(255,255,255,0.5)',
    marginTop: 16,
    fontSize: 16,
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
  },
  scannerLine: {
    height: 4,
    width: '100%',
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#00E5FF',
    borderWidth: 3,
    borderRadius: 8,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  tl: { top: 20, left: 20, borderBottomWidth: 0, borderRightWidth: 0 },
  tr: { top: 20, right: 20, borderBottomWidth: 0, borderLeftWidth: 0 },
  bl: { bottom: 20, left: 20, borderTopWidth: 0, borderRightWidth: 0 },
  br: { bottom: 20, right: 20, borderTopWidth: 0, borderLeftWidth: 0 },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingBottom: Platform.OS === 'ios' ? 20 : 30,
    paddingTop: 10,
  },
  iconBtn: {
    padding: 10,
  },
  shutterBtnOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterBtnInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF',
  },
  processContainer: {
    flex: 1,
  },
  processBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
    borderRadius: 16,
  },
  processBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  loadingWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
  },
  loadingText: {
    color: '#00E5FF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  }
});
