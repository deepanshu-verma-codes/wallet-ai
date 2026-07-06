import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Image, SafeAreaView, Platform } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useTransactionStore } from '../store/useTransactionStore';
import { RootStackParamList } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore, CURRENCY_SYMBOLS, EXCHANGE_RATES } from '../store/useSettingsStore';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Dashboard'>;

export const DashboardScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { transactions } = useTransactionStore();
  const { user } = useAuthStore();
  const { currency } = useSettingsStore();

  const handleProfileClick = () => {
    navigation.navigate('ProfileSettings');
  };

  const metrics = useMemo(() => {
    const fallbackCurrency = currency || 'USD';
    const rate = EXCHANGE_RATES[fallbackCurrency] || 1;
    const sym = CURRENCY_SYMBOLS[fallbackCurrency] || '$';

    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const monthlyExpenses = (transactions || []).filter(t => {
      if (!t || !t.date || t.status !== 'completed') return false;
      const tDate = new Date(t.date);
      return t.type === 'expense' && tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
    });

    const totalSpend = monthlyExpenses.reduce((sum, t) => sum + ((t.amount || 0) * rate), 0);
    
    // Compute daily spends for the current month
    const dailyData = Array.from({ length: daysInMonth }, (_, i) => {
      const daySpend = monthlyExpenses
        .filter(t => new Date(t.date).getDate() === i + 1)
        .reduce((sum, t) => sum + ((t.amount || 0) * rate), 0);
      return { day: i + 1, spend: daySpend };
    });

    const maxSpend = Math.max(...dailyData.map(d => d.spend), 1);

    return {
      totalSpend: totalSpend || 0,
      dailyData,
      maxSpend,
      sym,
      monthName: today.toLocaleString('default', { month: 'long', year: 'numeric' }).toUpperCase(),
      monthShort: today.toLocaleString('default', { month: 'short' }),
      daysInMonth
    };
  }, [transactions, currency]);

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
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
        
        {/* Header Gradient Card */}
        <LinearGradient 
          colors={['#00E5FF', '#D500F9']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.headerGradient}
        >
          <SafeAreaView>
            <View style={styles.topNav}>
              <View style={{ width: 28 }} />
              <Text style={styles.appName}>WalletAI</Text>
              <TouchableOpacity onPress={handleProfileClick} style={styles.avatarButton}>
                {user?.profileImage ? (
                  <Image source={{ uri: user.profileImage }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarFallbackText}>
                      {user?.firstName ? user.firstName.charAt(0).toUpperCase() : '?'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.balanceSection}>
              <View>
                <Text style={styles.balanceLabel}>Total Balance</Text>
                <Text style={styles.balanceAmount}>{metrics.sym}{metrics.totalSpend.toFixed(2)}</Text>
              </View>
              <View style={styles.welcomeSection}>
                <Text style={styles.welcomeText}>Welcome, {user?.firstName || 'User'}!</Text>
                <Text style={styles.monthText}>{metrics.monthName}</Text>
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.mainContent}>
          {/* Monthly Spending Card */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={styles.chartTitle}>Monthly Spending</Text>
                <Text style={styles.chartSubtitle}>{metrics.monthShort} 1-{metrics.daysInMonth}</Text>
              </View>
              <TouchableOpacity style={styles.addExpenseBtn} onPress={() => navigation.navigate('ManualEntry')}>
                <Text style={styles.addExpenseText}>+ Add Expense</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.chartContainer}>
              {metrics.dailyData.map((data, index) => {
                const barHeight = Math.max((data.spend / metrics.maxSpend) * 100, 2);
                const showLabel = 
                  index === 0 || 
                  index === metrics.daysInMonth - 1 || 
                  ((index + 1) % 5 === 0 && (metrics.daysInMonth - 1 - index) > 1);
                  
                return (
                  <View key={index} style={styles.barCol}>
                    <View style={styles.barTrack}>
                      <LinearGradient 
                        colors={['#00E5FF', '#D500F9']} 
                        style={[styles.barFill, { height: `${barHeight}%` }]} 
                      />
                    </View>
                    <Text style={styles.barLabel}>{showLabel ? data.day : ''}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Recent Transactions */}
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>RECENT TRANSACTIONS</Text>
            <TouchableOpacity onPress={() => navigation.navigate('AllTransactions')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.txList}>
            {transactions.filter(t => t.status === 'completed').slice(0, 5).map((t, index) => (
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
                  <Text style={styles.txCategory}>{metrics.sym}{t.amount} | {t.category}</Text>
                </View>
                
                <View style={styles.txAmountContainer}>
                  <Text style={styles.txAmount}>
                    {metrics.sym}{((t.amount || 0) * (EXCHANGE_RATES[currency || 'USD'] || 1)).toFixed(2)}
                  </Text>
                  <Text style={styles.txDate}>{new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>
                </View>
              </TouchableOpacity>
            ))}
            {transactions.filter(t => t.status === 'completed').length === 0 && (
              <Text style={styles.emptyText}>No recent transactions found.</Text>
            )}
          </View>
        </View>

      </ScrollView>

      {/* Floating Scan Button (Right Side) */}
      <TouchableOpacity 
        style={styles.floatingCameraBtn} 
        onPress={() => navigation.navigate('Camera')}
      >
        <LinearGradient 
          colors={['#00E5FF', '#D500F9']} 
          style={styles.floatingCameraGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="camera" size={28} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Custom Bottom Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottomTab} onPress={() => navigation.navigate('ManualEntry')}>
          <Ionicons name="add-circle-outline" size={26} color="#8E8E93" />
          <Text style={styles.bottomTabText}>Add</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomTab} onPress={() => {}}>
          <Ionicons name="home" size={26} color="#D500F9" />
          <Text style={styles.bottomTabTextActive}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomTab} onPress={() => navigation.navigate('AllTransactions')}>
          <Ionicons name="list-outline" size={26} color="#8E8E93" />
          <Text style={styles.bottomTabText}>History</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FB', // very light off-white like the screenshot
  },
  scrollContent: {
    paddingBottom: 120, // space for fab
  },
  headerGradient: {
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    paddingBottom: 40,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 10,
  },
  appName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarFallbackText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  balanceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    marginTop: 30,
  },
  balanceLabel: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -1,
  },
  welcomeSection: {
    alignItems: 'flex-end',
    paddingBottom: 8,
  },
  welcomeText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '600',
  },
  monthText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
    letterSpacing: 1,
  },
  mainContent: {
    paddingHorizontal: 20,
    marginTop: -20,
  },
  chartCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  chartSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  addExpenseBtn: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addExpenseText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
  },
  barTrack: {
    width: 6,
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: '100%',
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 10,
    color: '#8E8E93',
    marginTop: 8,
    height: 14,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 1,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  txList: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.03,
    shadowRadius: 20,
    elevation: 3,
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9F9FB',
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
  },
  txMerchant: {
    fontSize: 16,
    fontWeight: '600',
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
    color: '#1C1C1E',
    marginBottom: 4,
  },
  txDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  emptyText: {
    textAlign: 'center',
    color: '#8E8E93',
    paddingVertical: 20,
    fontSize: 14,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingBottom: Platform.OS === 'ios' ? 30 : 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  bottomTab: {
    alignItems: 'center',
    flex: 1,
  },
  bottomTabText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '600',
    marginTop: 4,
  },
  bottomTabTextActive: {
    fontSize: 12,
    color: '#D500F9',
    fontWeight: '700',
    marginTop: 4,
  },
  floatingCameraBtn: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: 20,
    shadowColor: '#D500F9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  floatingCameraGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
