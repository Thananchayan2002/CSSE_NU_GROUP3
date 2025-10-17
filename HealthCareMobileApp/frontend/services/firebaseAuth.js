// frontend/services/firebaseAuth.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { authService } from './authService';

const firebaseConfig = {
  apiKey: "AIzaSyDIpbGCUpuy3WNw9XUn2k3mJI19unAOU4w",
  authDomain: "edulink-37eca.firebaseapp.com",
  projectId: "edulink-37eca",
  storageBucket: "edulink-37eca.firebasestorage.app",
  messagingSenderId: "89078948722",
  appId: "1:89078948722:web:7557523772c3ec4a7eb3eb",
};

// Initialize Firebase app only for Firestore/Storage usage
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Keep Firestore and Storage available for parts of the app that still use them
const db = getFirestore(app);
const storage = getStorage(app);

// Auth shim: provide a minimal compatibility layer for existing code that calls
// firebase auth functions. Those calls are forwarded to the backend authService.
const auth = {
  // signInWithEmailAndPassword(auth, email, password)
  signInWithEmailAndPassword: async (_auth, email, password) => {
    const result = await authService.login(email, password);
    // Return a shape similar to Firebase's UserCredential
    return { user: result.user };
  },

  // createUserWithEmailAndPassword(auth, email, password)
  createUserWithEmailAndPassword: async (_auth, email, password) => {
    // Try to register using backend. We will set a simple displayName from email local-part
    const displayName = email.split('@')[0];
    const result = await authService.register({ displayName, email, password, role: 'patient' });
    return { user: result.user };
  },

  // signOut(auth)
  signOut: async () => {
    await authService.logout();
    return;
  },

  // Compatibility stubs (no-ops)
  updateProfile: async () => Promise.resolve(),
  updatePassword: async () => Promise.resolve(),
  reauthenticateWithCredential: async () => Promise.resolve(),
};

const EmailAuthProvider = {
  credential: (email, password) => ({ email, password }),
};

export { auth, db, storage, EmailAuthProvider };