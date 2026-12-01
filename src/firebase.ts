import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import firebaseAppletConfig from '../firebase-applet-config.json';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  onSnapshot, 
  arrayUnion, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  orderBy, 
  limit, 
  serverTimestamp 
} from 'firebase/firestore';

// Handle both Node.js (server) and Vite (client) environments
const getEnvVar = (key: string) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    // @ts-ignore
    return import.meta.env[key];
  }
  return '';
};

const firebaseConfig = {
  apiKey: getEnvVar('VITE_FIREBASE_API_KEY') || (firebaseAppletConfig as any).apiKey || 'dummy-api-key',
  authDomain: getEnvVar('VITE_FIREBASE_AUTH_DOMAIN') || (firebaseAppletConfig as any).authDomain || 'dummy-auth-domain',
  projectId: getEnvVar('VITE_FIREBASE_PROJECT_ID') || (firebaseAppletConfig as any).projectId || 'dummy-project-id',
  storageBucket: getEnvVar('VITE_FIREBASE_STORAGE_BUCKET') || (firebaseAppletConfig as any).storageBucket || 'dummy-storage-bucket',
  messagingSenderId: getEnvVar('VITE_FIREBASE_MESSAGING_SENDER_ID') || (firebaseAppletConfig as any).messagingSenderId || 'dummy-sender-id',
  appId: getEnvVar('VITE_FIREBASE_APP_ID') || (firebaseAppletConfig as any).appId || 'dummy-app-id'
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
};

export enum OperationType {
  READ = 'READ',
  WRITE = 'WRITE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  GET = 'GET'
}

export const handleFirestoreError = (error: any, operation: OperationType, context: string) => {
  console.error(`[Firestore ${operation}] Error in ${context}:`, error);
  throw error;
};

export {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  arrayUnion,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  orderBy,
  limit,
  serverTimestamp
};
