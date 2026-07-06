import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

// In a real app, you'd use a .env file and react-native-config or expo-env
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.100:3000/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const ReceiptAPI = {
  uploadReceipt: async (imageUri: string, mimeType: string, fileName: string) => {
    const formData = new FormData();
    
    // React Native FormData requires a specific format for files
    formData.append('receiptImage', {
      uri: imageUri,
      type: mimeType,
      name: fileName,
    } as any);

    const response = await apiClient.post('/receipts/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },
  
  confirmTransaction: async (transactionId: string, updates: any) => {
    const response = await apiClient.put(`/receipts/${transactionId}/confirm`, updates);
    return response.data;
  },
  
  syncOfflineTransactions: async (transactions: any[]) => {
    const response = await apiClient.post('/receipts/sync', { transactions });
    return response.data;
  }
};
