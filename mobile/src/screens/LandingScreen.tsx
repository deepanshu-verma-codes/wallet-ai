import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<RootStackParamList, 'Landing'>;
const { width } = Dimensions.get('window');

export const LandingScreen = ({ navigation }: Props) => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <LinearGradient 
        colors={['#00E5FF', '#D500F9']} 
        start={{ x: 0, y: 0 }} 
        end={{ x: 1, y: 1 }} 
        style={styles.heroSection}
      >
        <Text style={styles.heroTitle}>Smart Expense Tracker</Text>
        <Text style={styles.heroSubtitle}>Automate your finances with AI.</Text>
        
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Auth')}>
          <Text style={styles.primaryButtonText}>Get Started</Text>
          <Ionicons name="arrow-forward" size={20} color="#D500F9" style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </LinearGradient>

      {/* Feature 1: OCR */}
      <View style={styles.featureSection}>
        <LinearGradient 
          colors={['#00E5FF', '#D500F9']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.iconPlaceholder}
        >
          <Ionicons name="scan-outline" size={36} color="#FFF" />
        </LinearGradient>
        <Text style={styles.featureTitle}>AI Receipt Scanning</Text>
        <Text style={styles.featureDesc}>Don't type it out. Just snap a photo of your receipt and our AI will extract the merchant, total, and itemize everything for you.</Text>
      </View>

      {/* Feature 2: Analytics */}
      <View style={[styles.featureSection, styles.featureAlternate]}>
        <LinearGradient 
          colors={['#D500F9', '#00E5FF']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.iconPlaceholder}
        >
          <Ionicons name="bar-chart-outline" size={36} color="#FFF" />
        </LinearGradient>
        <Text style={styles.featureTitle}>Beautiful Monthly Graphs</Text>
        <Text style={styles.featureDesc}>Visualize your spending habits. See dynamic bar charts mapping your expenses month-over-month to keep your budget on track.</Text>
      </View>

      {/* Feature 3: Offline First */}
      <View style={styles.featureSection}>
        <LinearGradient 
          colors={['#00E5FF', '#D500F9']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.iconPlaceholder}
        >
          <Ionicons name="cloud-offline-outline" size={36} color="#FFF" />
        </LinearGradient>
        <Text style={styles.featureTitle}>Works Offline</Text>
        <Text style={styles.featureDesc}>No internet? No problem. Log expenses on the subway or in the air, and we will sync everything to the cloud automatically when you reconnect.</Text>
      </View>

      <View style={styles.footerSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FB',
  },
  heroSection: {
    height: 480,
    justifyContent: 'flex-end',
    padding: 30,
    paddingBottom: 60,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    marginBottom: 20,
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  heroTitle: {
    fontSize: 46,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  heroSubtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 10,
    marginBottom: 40,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  primaryButtonText: {
    color: '#1C1C1E',
    fontSize: 18,
    fontWeight: '800',
  },
  featureSection: {
    padding: 40,
    alignItems: 'center',
  },
  featureAlternate: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 20,
    elevation: 2,
    marginVertical: 10,
  },
  iconPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 5,
  },
  featureTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1C1C1E',
    marginBottom: 12,
    textAlign: 'center',
  },
  featureDesc: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500',
  },
  footerSpacer: {
    height: 100,
  }
});
