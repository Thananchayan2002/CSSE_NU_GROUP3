// frontend/screens/LoginScreen.js
import { useState, useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
import { TextInput, Button, Title, Card, Snackbar } from "react-native-paper";
import { authService } from "../services/authService";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen({ route, navigation, onLoginSuccess }) {
  const [email, setEmail] = useState("Thanu@gmail.com");
  const [password, setPassword] = useState("1234");
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const msg = route?.params?.msg;

  useEffect(() => {
    if (msg) showMessage(msg);
  }, [msg]);

  const showMessage = (msg, error = false) => {
    setMessage(msg);
    setIsError(error);
    setSnackbarVisible(true);
  };

  const handleLogin = async () => {
    const mail = (email || "").trim();
    if (!mail || !password) {
      showMessage("Please enter email and password", true);
      return;
    }

    setLoading(true);
    try {
      const result = await authService.login(mail, password);

      // authService saves token and userData; also mirror older keys for compatibility
      try {
        await AsyncStorage.setItem("isLoggedIn", "true");
        await AsyncStorage.setItem("userEmail", mail);
      } catch (e) {
        console.warn("Failed to save login data locally:", e);
      }

      showMessage("Login successful! Welcome to the app");

      if (onLoginSuccess) {
        setTimeout(() => onLoginSuccess(), 300);
      }
    } catch (e) {
      let userMessage = e?.message ?? 'Login failed';
      if (e?.status === 403) {
        userMessage = 'Access denied: patients are not allowed to login here';
      } else if (e?.status === 401) {
        userMessage = 'Invalid email or password';
      }

      showMessage(userMessage, true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>VitalBridge</Title>
          
          <View style={{ height: 1 }} />

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            theme={{
              colors: {
                primary: "#1976d2",
                outline: "#90caf9",
                background: "#f8f9ff",
              }
            }}
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            style={styles.input}
            secureTextEntry
            theme={{
              colors: {
                primary: "#1976d2",
                outline: "#90caf9",
                background: "#f8f9ff",
              }
            }}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            style={styles.button}
            theme={{
              colors: {
                primary: "#1976d2",
                onPrimary: "#ffffff",
              }
            }}
            labelStyle={{
              fontSize: 16,
              fontWeight: "600",
              letterSpacing: 0.5,
            }}
          >
            Login
          </Button>

          {isError && (
            <Text style={styles.errorText}>{message}</Text>
          )}
        </Card.Content>
      </Card>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={{ 
          backgroundColor: isError ? "#f44336" : "#4caf50",
          borderRadius: 12,
          elevation: 6,
          shadowColor: isError ? "#d32f2f" : "#2e7d32",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.3,
          shadowRadius: 6,
        }}
      >
        {message}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#e3f2fd", // Light blue background
  },
  card: {
    padding: 30,
    borderRadius: 16,
    elevation: 8,
    shadowColor: "#1976d2",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#bbdefb", // Light blue border
  },
  title: {
    textAlign: "center",
    marginBottom: 40,
    fontSize: 32,
    fontWeight: "bold",
    color: "#1565c0", // Deep blue
    textShadowColor: "#e3f2fd",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  input: {
    marginBottom: 20,
    backgroundColor: "#f8f9ff", // Very light blue background
    borderRadius: 12,
    borderColor: "#90caf9", // Medium blue border
    borderWidth: 1.5,
  },
  button: {
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#1976d2", // Primary blue
    elevation: 4,
    shadowColor: "#1976d2",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  linkButton: {
    marginTop: 20,
    paddingVertical: 8,
  },
  errorText: {
    color: '#f44336',
    marginTop: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
});
 