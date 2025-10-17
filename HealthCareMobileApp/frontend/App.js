// frontend/App.js
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginScreen from './screens/LoginScreen';
import QRScannerScreen from './screens/QRScannerScreen';
import PatientDetailsScreen from './screens/PatientDetailsScreen';
import AppointmentsScreen from './screens/AppointmentsScreen';
import MedicalRecordsScreen from './screens/MedicalRecordsScreen';
import authService from './services/authService';

const Stack = createNativeStackNavigator();

// Custom theme with blue colors
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#1976d2',
    accent: '#1565c0',
    background: '#e3f2fd',
    surface: '#ffffff',
    text: '#1565c0',
    placeholder: '#90caf9',
    backdrop: 'rgba(25, 118, 210, 0.5)',
  },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // On startup, read stored userData if present to reduce flicker
    (async () => {
      try {
        const stored = await AsyncStorage.getItem('userData');
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch (e) {
        // ignore
      } finally {
        setIsLoading(false);
      }
    })();

    // Subscribe to auth changes
    const unsubscribe = authService.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  if (isLoading) {
    return (
      <PaperProvider theme={theme}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Loading...</Text>
        </View>
      </PaperProvider>
    );
  }

  const AuthStack = () => (
    <Stack.Navigator>
      <Stack.Screen name="Login" options={{ headerShown: false }}>
        {(props) => (
          <LoginScreen
            {...props}
            onLoginSuccess={() => {
              /* no-op: authService.onAuthStateChanged will update */
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );

  const AppStack = () => (
    <Stack.Navigator>
      <Stack.Screen name="QRScanner" component={QRScannerScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PatientDetails" component={PatientDetailsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Appointments" component={AppointmentsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="MedicalRecords" component={MedicalRecordsScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>{user ? <AppStack /> : <AuthStack />}</NavigationContainer>
    </PaperProvider>
  );
}
