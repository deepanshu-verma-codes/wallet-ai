import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

// Screens
import { LandingScreen } from '../screens/LandingScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { CameraScreen } from '../screens/CameraScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { TransactionReviewScreen } from '../screens/TransactionReviewScreen';
import { ManualEntryScreen } from '../screens/ManualEntryScreen';
import { ProfileSettingsScreen } from '../screens/ProfileSettingsScreen';
import { AllTransactionsScreen } from '../screens/AllTransactionsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Landing"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#F2F2F7',
          },
          headerShadowVisible: false,
          headerTintColor: '#1C1C1E',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#F2F2F7',
          }
        }}
      >
        <Stack.Screen 
          name="Landing" 
          component={LandingScreen} 
          options={{ headerShown: false }}
        />

        <Stack.Screen 
          name="Auth" 
          component={AuthScreen} 
          options={{ title: 'Account', headerShown: false }}
        />

        <Stack.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ title: 'Overview', headerShown: false, gestureEnabled: false }}
        />
        
        <Stack.Screen 
          name="Camera" 
          component={CameraScreen} 
          options={{ 
            title: 'Scan Receipt',
            headerShown: false
          }}
        />

        <Stack.Screen 
          name="ManualEntry" 
          component={ManualEntryScreen} 
          options={{ title: 'Manual Entry', presentation: 'modal', headerShown: false }}
        />

        <Stack.Screen 
          name="ProfileSettings" 
          component={ProfileSettingsScreen} 
          options={{ headerShown: false }}
        />

        <Stack.Screen 
          name="TransactionReview" 
          component={TransactionReviewScreen} 
          options={{ title: 'Review Expense', presentation: 'modal', headerShown: false }}
        />
        
        <Stack.Screen 
          name="AllTransactions" 
          component={AllTransactionsScreen} 
          options={{ title: 'All Transactions', presentation: 'modal', headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
