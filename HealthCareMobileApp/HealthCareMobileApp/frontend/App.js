// frontend/App.js
import { useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider as PaperProvider, DefaultTheme } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoginScreen from "./screens/LoginScreen";
import QRScannerScreen from "./screens/QRScannerScreen";
import PatientDetailsScreen from "./screens/PatientDetailsScreen";

const Stack = createNativeStackNavigator();

// Custom theme with blue colors
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: "#1976d2",
    accent: "#1565c0",
    background: "#e3f2fd",
    surface: "#ffffff",
    text: "#1565c0",
    placeholder: "#90caf9",
    backdrop: "rgba(25, 118, 210, 0.5)",
  },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for stored login on app start
  useEffect(() => {
    const checkStoredLogin = async () => {
      try {
        const isLoggedIn = await AsyncStorage.getItem("isLoggedIn");
        if (isLoggedIn === "true") {
          const storedEmail = await AsyncStorage.getItem("userEmail");
          setUser({ email: storedEmail || "Thanu@gmail.com" });
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error checking stored login:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkStoredLogin();

    // Listen for focus events to check login status
    const unsubscribe = NavigationContainer.addListener?.('state', checkStoredLogin) || (() => {});
    
    return unsubscribe;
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
      <Stack.Screen
        name="Login"
        options={{ headerShown: false }}
      >
        {(props) => <LoginScreen {...props} onLoginSuccess={() => {
          // Force re-check of login status
          AsyncStorage.getItem("isLoggedIn").then(isLoggedIn => {
            if (isLoggedIn === "true") {
              AsyncStorage.getItem("userEmail").then(email => {
                setUser({ email: email || "Thanu@gmail.com" });
              });
            }
          });
        }} />}
      </Stack.Screen>
    </Stack.Navigator>
  );

  const AppStack = () => (
    <Stack.Navigator>
      <Stack.Screen
        name="QRScanner"
        component={QRScannerScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PatientDetails"
        component={PatientDetailsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        {user ? <AppStack /> : <AuthStack />}
      </NavigationContainer>
    </PaperProvider>
  );
}
