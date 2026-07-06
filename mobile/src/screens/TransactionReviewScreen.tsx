import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, SafeAreaView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTransactionStore, LineItem } from '../store/useTransactionStore';
import { useSettingsStore, CURRENCY_SYMBOLS, EXCHANGE_RATES } from '../store/useSettingsStore';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionReview'>;

export const TransactionReviewScreen = ({ route, navigation }: Props) => {
  const { id } = route.params;
  const { transactions, updateTransaction } = useTransactionStore();
  const { currency } = useSettingsStore();
  
  const [merchantName, setMerchantName] = useState('');
  const [totalAmount, setTotalAmount] = useState('0');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [originalTx, setOriginalTx] = useState<any>(null);

  useEffect(() => {
    const transaction = transactions.find(t => t.offlineId === id || t._id === id);
    if (transaction) {
      setOriginalTx(transaction);
      setMerchantName(transaction.merchantName || '');
      setTotalAmount(transaction.amount ? transaction.amount.toString() : '0');
      setLineItems(transaction.lineItems ? JSON.parse(JSON.stringify(transaction.lineItems)) : []);
    }
  }, [id, transactions]);

  const hasChanges = originalTx ? (
    merchantName !== (originalTx.merchantName || '') ||
    parseFloat(totalAmount || '0') !== (originalTx.amount || 0) ||
    JSON.stringify(lineItems) !== JSON.stringify(originalTx.lineItems || [])
  ) : false;

  const handleUpdateItem = (index: number, field: keyof LineItem, value: string) => {
    const updatedItems = [...lineItems];
    if (field === 'amount') {
      // Discard invalid/excessive decimal entries immediately
      if (!/^\d*\.?\d{0,2}$/.test(value)) return;
      
      updatedItems[index][field] = parseFloat(value) || 0;
    } else {
      updatedItems[index][field] = value as string;
    }
    setLineItems(updatedItems);
    
    const newTotal = updatedItems.reduce((sum, item) => sum + item.amount, 0);
    setTotalAmount(newTotal.toFixed(2));
  };

  const handleSave = () => {
    const parsedTotal = parseFloat(totalAmount);
    
    if (isNaN(parsedTotal) || parsedTotal <= 0) {
      Alert.alert('Invalid Amount', 'Please ensure the total amount is greater than 0.');
      return;
    }

    updateTransaction(id, {
      merchantName,
      amount: parsedTotal,
      lineItems,
      status: 'completed',
    });

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <LinearGradient 
          colors={['#00E5FF', '#D500F9']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.headerGradient}
        >
          <SafeAreaView>
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Text style={styles.title}>Review Receipt</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                  <Ionicons name="close-circle" size={32} color="rgba(255,255,255,0.8)" />
                </TouchableOpacity>
              </View>
              <Text style={styles.subtitle}>Verify the AI parsed data below.</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Top Level Metadata */}
          <View style={styles.card}>
            <Text style={styles.label}>Merchant Name</Text>
            <TextInput
              style={styles.input}
              value={merchantName}
              onChangeText={setMerchantName}
              placeholder="e.g. Whole Foods"
              placeholderTextColor="#C7C7CC"
            />
            
            <Text style={[styles.label, { marginTop: 16 }]}>Total Amount</Text>
            <TextInput
              style={styles.input}
              value={totalAmount}
              onChangeText={(text) => {
                if (/^\d*\.?\d{0,2}$/.test(text)) setTotalAmount(text);
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          {/* Line Items List */}
          <Text style={styles.sectionTitle}>Line Items</Text>
          {lineItems.map((item, index) => (
            <View key={index} style={styles.itemCard}>
              <View style={styles.itemHeaderRow}>
                <TextInput
                  style={styles.itemDescriptionInput}
                  value={item.description}
                  onChangeText={(text) => handleUpdateItem(index, 'description', text)}
                />
                <View style={styles.currencyWrapper}>
                  <Text style={styles.currencySymbol}>{CURRENCY_SYMBOLS[currency]}</Text>
                  <TextInput
                    style={styles.itemAmountInput}
                    value={item.amount.toString()}
                    onChangeText={(text) => handleUpdateItem(index, 'amount', text)}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
              <TextInput
                style={styles.itemCategoryInput}
                value={item.category}
                onChangeText={(text) => handleUpdateItem(index, 'category', text)}
                placeholder="Category"
              />
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity onPress={handleSave} disabled={!hasChanges}>
            {hasChanges ? (
              <LinearGradient 
                colors={['#00E5FF', '#D500F9']} 
                start={{ x: 0, y: 0 }} 
                end={{ x: 1, y: 1 }} 
                style={styles.saveButton}
              >
                <Text style={styles.saveButtonText}>Confirm & Save</Text>
                <Ionicons name="checkmark-circle" size={24} color="#FFF" style={{ marginLeft: 8 }} />
              </LinearGradient>
            ) : (
              <View style={styles.disabledButton}>
                <Text style={styles.disabledButtonText}>Confirm & Save</Text>
                <Ionicons name="checkmark-circle" size={24} color="#8E8E93" style={{ marginLeft: 8 }} />
              </View>
            )}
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
    fontSize: 28,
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
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.03,
    shadowRadius: 20,
    elevation: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C1C1E',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#D500F9', // Matched to gradient theme
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemDescriptionInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  currencyWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9FB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginLeft: 12,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8E8E93',
    marginRight: 2,
  },
  itemAmountInput: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C1C1E',
    minWidth: 50,
    textAlign: 'right',
  },
  itemCategoryInput: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    backgroundColor: '#F9F9FB',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: 'hidden',
  },
  footer: {
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  saveButton: {
    flexDirection: 'row',
    paddingVertical: 18,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  disabledButton: {
    flexDirection: 'row',
    paddingVertical: 18,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E5E5EA',
  },
  disabledButtonText: {
    color: '#8E8E93',
    fontSize: 18,
    fontWeight: '700',
  },
});
