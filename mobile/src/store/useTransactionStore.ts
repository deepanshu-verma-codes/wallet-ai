import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReceiptAPI } from '../services/api';
import 'react-native-get-random-values'; // Required for uuid in React Native
import { v4 as uuidv4 } from 'uuid';

export interface LineItem {
  description: string;
  amount: number;
  category: string;
}

export interface Transaction {
  _id?: string; // Backend ID, undefined if offline-only
  offlineId: string;
  amount: number;
  merchantName: string;
  date: Date | string;
  category: string;
  type: 'expense' | 'income';
  lineItems: LineItem[];
  status: 'pending' | 'completed' | 'failed';
  isSynced: boolean;
}

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  addOfflineTransaction: (transactionData: Omit<Transaction, 'offlineId' | 'isSynced' | 'status'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  syncPendingTransactions: () => Promise<void>;
  processReceipt: (imageUri: string, mimeType: string) => Promise<Transaction | null>;
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => ({
      transactions: [],
      isLoading: false,
      error: null,

      addOfflineTransaction: (transactionData) => {
        const newTransaction: Transaction = {
          ...transactionData,
          offlineId: uuidv4(),
          status: 'completed',
          isSynced: false, // Flagged for background sync
        };

        set((state) => ({
          transactions: [newTransaction, ...state.transactions],
        }));
      },

      updateTransaction: (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t._id === id || t.offlineId === id ? { ...t, ...updates } : t
          ),
        }));
      },

      syncPendingTransactions: async () => {
        const state = get();
        const pendingSync = state.transactions.filter((t) => !t.isSynced && t.status === 'completed');

        if (pendingSync.length === 0) return;

        try {
          // Push batch to our backend (Implementation assumed in backend)
          const result = await ReceiptAPI.syncOfflineTransactions(pendingSync);
          
          if (result.success) {
            // Mark all successfully pushed transactions as synced
            set((state) => ({
              transactions: state.transactions.map((t) => 
                pendingSync.find(p => p.offlineId === t.offlineId) 
                  ? { ...t, isSynced: true, _id: result.data.find((mapped: any) => mapped.offlineId === t.offlineId)?._id }
                  : t
              )
            }));
          }
        } catch (error: any) {
          console.error('Background sync failed, will retry later:', error.message);
        }
      },

      processReceipt: async (imageUri, mimeType) => {
        set({ isLoading: true, error: null });
        try {
          const fileName = imageUri.split('/').pop() || 'receipt.jpg';
          const response = await ReceiptAPI.uploadReceipt(imageUri, mimeType, fileName);
          
          if (response.success) {
            const parsedTransaction: Transaction = {
              ...response.data,
              isSynced: true, // It originated from the server
            };
            
            set((state) => ({
              transactions: [parsedTransaction, ...state.transactions],
              isLoading: false,
            }));
            
            return parsedTransaction;
          }
          throw new Error('Failed to parse receipt');
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return null;
        }
      }
    }),
    {
      name: 'expense-tracker-storage', // unique name
      storage: createJSONStorage(() => AsyncStorage),
      // We don't want to persist UI loading states
      partialize: (state) => ({ transactions: state.transactions }),
    }
  )
);
