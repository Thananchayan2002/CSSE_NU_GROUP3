import React, { useState } from "react";
import { View, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform, Image, Pressable } from "react-native";
import { TextInput, Button, Title, Card, RadioButton, Text } from "react-native-paper";
import * as ImagePicker from 'expo-image-picker';
import { API_BASE } from "../services/api";
import { auth, db, storage } from "../services/firebaseAuth";
import { createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, setDoc, serverTimestamp, collection, query, where, getDocs } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const ROLES = ["student", "teacher", "parent"];

export default function RegisterScreen({ navigation }) {
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState("student");
  const [grade, setGrade] = useState("6");
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [busy, setBusy] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'Images',
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  async function apiPost(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
    return data;
  }

  async function validateStudent(email, password) {
    try {
      // First check if student exists in database
      const q = query(
        collection(db, "users"), 
        where("email", "==", email.trim()),
        where("role", "==", "student")
      );
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        return false;
      }
      
      // Then validate credentials by attempting to sign in
      const currentUser = auth.currentUser;
      await signInWithEmailAndPassword(auth, email.trim(), password);
      
      // Sign out the student and restore current user session if any
      await signOut(auth);
      if (currentUser) {
        // Note: In a real app, you'd need to handle this more carefully
        // This is a simplified approach for validation
      }
      
      return true;
    } catch (error) {
      console.error('Student validation error:', error);
      return false;
    }
  }

  async function onRegister() {
    const trimmedEmail = (email || "").trim();
    if (!displayName || !trimmedEmail || password.length < 6) {
      Alert.alert("Missing info", "Please fill name, email and a 6+ char password.");
      return;
    }
    if (role === "teacher" && !subject.trim()) {
      Alert.alert("Missing info", "Please enter your subject.");
      return;
    }
    if (role === "parent") {
      if (!studentEmail.trim() || !studentPassword.trim()) {
        Alert.alert("Missing info", "Please enter student email and password.");
        return;
      }
    } 

    setBusy(true);
    try {
      if (role === "parent") {
        const isValidStudent = await validateStudent(studentEmail.trim(), studentPassword);
        if (!isValidStudent) {
          Alert.alert("Invalid Student", "Student email or password is incorrect.");
          setBusy(false);
          return;
        }
      }

      const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      await updateProfile(cred.user, { displayName });

      // Store image path locally instead of uploading to Firebase Storage
      let imageUrl = profileImage; // Use local file path directly

      await setDoc(doc(db, "users", cred.user.uid), {
        displayName,
        email: trimmedEmail,
        role,
        grade: role === "student" ? grade : null,
        registrationYear: role === "student" ? new Date().getFullYear() : null,
        subject: role === "teacher" ? subject.trim() : null,
        studentEmail: role === "parent" ? studentEmail.trim() : null,
        profileImage: imageUrl,
        points: role === "student" ? 0 : null,
        createdAt: serverTimestamp(),
      });

      // Skip API call if not needed
      // await apiPost("/user/register", { ... });

      Alert.alert("Success", "Account created successfully!");
      // User is automatically logged in after registration, no need to navigate
    } catch (e) {
      console.error('Registration error:', e);
      Alert.alert("Sign up failed", e?.message ?? "Unknown error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Join EduLink</Title>

            <Pressable style={styles.imageContainer} onPress={pickImage}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.profileImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderText}>📷</Text>
                  <Text style={styles.imageText}>Add Photo</Text>
                </View>
              )} 
            </Pressable>

            <TextInput
              label="Full Name *"
              value={displayName}
              onChangeText={setDisplayName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Email *"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              label="Password *"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              style={styles.input}
              secureTextEntry
            />

            <Text style={styles.sectionTitle}>Role</Text>
            <RadioButton.Group onValueChange={setRole} value={role}>
              {ROLES.map((r) => (
                <View style={styles.radioItem} key={r}>
                  <RadioButton value={r} />
                  <Text>{r.charAt(0).toUpperCase() + r.slice(1)}</Text>
                </View>
              ))}
            </RadioButton.Group>

            {role === "student" && (
              <TextInput
                label="Class/Grade"
                value={grade}
                onChangeText={setGrade}
                mode="outlined"
                style={styles.input}
              />
            )}

            {role === "teacher" && (
              <TextInput
                label="Subject"
                value={subject}
                onChangeText={setSubject}
                mode="outlined"
                style={styles.input}
              />
            )}

            {role === "parent" && (
              <>
                <TextInput
                  label="Student Email"
                  value={studentEmail}
                  onChangeText={setStudentEmail}
                  mode="outlined"
                  style={styles.input}
                />
                <TextInput
                  label="Student Password"
                  value={studentPassword}
                  onChangeText={setStudentPassword}
                  mode="outlined"
                  style={styles.input}
                  secureTextEntry
                />
              </>
            )}

            <Button
              mode="contained"
              onPress={onRegister}
              loading={busy}
              style={styles.button}
            >
              Create Account
            </Button>

            <Button
              mode="text"
              onPress={() => navigation.replace("Login")}
              style={styles.linkButton}
            >
              Already have an account? Login
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  card: {
    margin: 20,
    padding: 20,
  },
  title: {
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 10,
  },
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  button: {
    marginTop: 20,
    paddingVertical: 5,
  },
  linkButton: {
    marginTop: 10,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  imagePlaceholderText: {
    fontSize: 30,
  },
  imageText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
});