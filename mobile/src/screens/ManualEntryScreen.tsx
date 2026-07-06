import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, SafeAreaView, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTransactionStore } from '../store/useTransactionStore';
import { useSettingsStore, CURRENCY_SYMBOLS, EXCHANGE_RATES } from '../store/useSettingsStore';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<RootStackParamList, 'ManualEntry'>;

export const ManualEntryScreen = ({ navigation }: Props) => {
  const { addOfflineTransaction } = useTransactionStore();
  const { currency } = useSettingsStore();
  
  const [merchantName, setMerchantName] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

  const isValidAmount = !isNaN(parseFloat(amount)) && parseFloat(amount) > 0;
  const isFormValid = merchantName.trim().length > 0 && isValidAmount;

  const handleSave = () => {
    if (!isFormValid) return;
    
    let parsedAmount = parseFloat(amount);
    
    parsedAmount = parsedAmount / EXCHANGE_RATES[currency];

    addOfflineTransaction({
      merchantName,
      amount: parsedAmount,
      date: new Date().toISOString(),
      type: 'expense',
      category: 'Uncategorized', 
      lineItems: [{
        description: description || 'Manual Entry',
        amount: parsedAmount,
        category: 'Uncategorized'
      }],
    });

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.container}>
        
        {/* Header Gradient */}
        <LinearGradient 
          colors={['#00E5FF', '#D500F9']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.headerGradient}
        >
          <SafeAreaView>
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Text style={styles.title}>Manual Entry</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                  <Ionicons name="close-circle" size={32} color="rgba(255,255,255,0.8)" />
                </TouchableOpacity>
              </View>
              <Text style={styles.subtitle}>Quickly log an expense without a receipt.</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            <Text style={styles.label}>Merchant / Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Starbucks"
              placeholderTextColor="#C7C7CC"
              value={merchantName}
              onChangeText={setMerchantName}
            />

            <Text style={styles.label}>Amount</Text>
            <View style={styles.amountContainer}>
              <Text style={styles.currencySymbol}>{CURRENCY_SYMBOLS[currency]}</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor="#C7C7CC"
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={(text) => {
                  if (/^\d*\.?\d{0,2}$/.test(text)) setAmount(text);
                }}
              />
            </View>

            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Morning coffee"
              placeholderTextColor="#C7C7CC"
              value={description}
              onChangeText={setDescription}
            />

            <Text style={styles.label}>Location (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 5th Ave Branch"
              placeholderTextColor="#C7C7CC"
              value={location}
              onChangeText={setLocation}
            />

            <TouchableOpacity onPress={handleSave} disabled={!isFormValid} style={{ marginTop: 20 }}>
              {isFormValid ? (
                <LinearGradient 
                  colors={['#00E5FF', '#D500F9']} 
                  start={{ x: 0, y: 0 }} 
                  end={{ x: 1, y: 1 }} 
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>Save Expense</Text>
                  <Ionicons name="checkmark-circle" size={24} color="#FFF" style={{ marginLeft: 8 }} />
                </LinearGradient>
              ) : (
                <View style={styles.disabledButton}>
                  <Text style={styles.disabledButtonText}>Save Expense</Text>
                  <Ionicons name="checkmark-circle" size={24} color="#8E8E93" style={{ marginLeft: 8 }} />
                </View>
              )}
            </TouchableOpacity>
          </View>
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
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 60,
  },
  form: {
    gap: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E8E93',
    marginBottom: -8, 
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '800',
    color: '#8E8E93',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    paddingVertical: 18,
    fontSize: 24,
    color: '#1C1C1E',
    fontWeight: '800',
  },
  primaryButton: {
    flexDirection: 'row',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
    flexDirection: 'row',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E5EA',
  },
  disabledButtonText: {
    color: '#8E8E93',
    fontSize: 18,
    fontWeight: '800',
  },
});
