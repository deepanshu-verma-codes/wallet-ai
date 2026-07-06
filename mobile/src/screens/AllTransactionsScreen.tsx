import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, SafeAreaView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTransactionStore } from '../store/useTransactionStore';
import { useSettingsStore, CURRENCY_SYMBOLS, EXCHANGE_RATES } from '../store/useSettingsStore';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Props = NativeStackScreenProps<RootStackParamList, 'AllTransactions'>;

export const AllTransactionsScreen = ({ navigation }: Props) => {
  const { transactions } = useTransactionStore();
  const { currency } = useSettingsStore();

  const fallbackCurrency = currency || 'USD';
  const rate = EXCHANGE_RATES[fallbackCurrency] || 1;
  const sym = CURRENCY_SYMBOLS[fallbackCurrency] || '$';

  const completedTransactions = useMemo(() => {
    return (transactions || []).filter(t => t.status === 'completed');
  }, [transactions]);

  const totalSpend = useMemo(() => {
    return completedTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + ((t.amount || 0) * rate), 0);
  }, [completedTransactions, rate]);

  const getCategoryIcon = (category: string) => {
    const lower = (category || '').toLowerCase();
    if (lower.includes('grocer') || lower.includes('food')) return 'cart';
    if (lower.includes('transport') || lower.includes('uber') || lower.includes('car') || lower.includes('ride')) return 'car';
    if (lower.includes('sub') || lower.includes('netflix')) return 'play-circle';
    if (lower.includes('dine') || lower.includes('restaurant')) return 'restaurant';
    return 'cube';
  };

  return (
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
              <Text style={styles.title}>All Transactions</Text>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                <Ionicons name="close-circle" size={32} color="rgba(255,255,255,0.8)" />
              </TouchableOpacity>
            </View>
            <Text style={styles.subtitle}>Your complete expense history.</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.listWrapper}>
          {completedTransactions.map((t, index) => (
            <TouchableOpacity 
              key={t._id || t.offlineId || index} 
              style={styles.txCard}
              onPress={() => navigation.navigate('TransactionReview', { id: (t.offlineId || t._id) as string })}
            >
              <LinearGradient 
                colors={['#00E5FF', '#D500F9']} 
                style={styles.txIconBg}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name={getCategoryIcon(t.category) as any} size={22} color="#FFF" />
              </LinearGradient>

              <View style={styles.txDetails}>
                <Text style={styles.txMerchant} numberOfLines={1}>{t.merchantName || 'Unknown Merchant'}</Text>
                <Text style={styles.txCategory}>{t.category}</Text>
              </View>
              
              <View style={styles.txAmountContainer}>
                <Text style={[styles.txAmount, { color: t.type === 'expense' ? "#1C1C1E" : "#34C759" }]}>
                  {t.type === 'expense' ? '-' : '+'}{sym}{((t.amount || 0) * rate).toFixed(2)}
                </Text>
                <Text style={styles.txDate}>{new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
              </View>
            </TouchableOpacity>
          ))}
          {completedTransactions.length === 0 && (
            <Text style={styles.emptyText}>No transactions found.</Text>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerLabel}>Total Expenses</Text>
        <Text style={styles.footerAmount}>{sym}{totalSpend.toFixed(2)}</Text>
      </View>
    </View>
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
  scrollContainer: {
    flex: 1,
  },
  listWrapper: {
    padding: 20,
    paddingBottom: 40,
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  txIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  txDetails: {
    flex: 1,
    paddingRight: 8,
  },
  txMerchant: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  txCategory: {
    fontSize: 13,
    color: '#8E8E93',
  },
  txAmountContainer: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  txDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  emptyText: {
    textAlign: 'center',
    color: '#8E8E93',
    marginTop: 40,
    fontSize: 15,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  footerLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  footerAmount: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1C1C1E',
  },
});
