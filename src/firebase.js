import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: "AIzaSyBegv-eQW1fVu0nXs4N0dFIipCvhJ2lyws",
  authDomain: "splitright-4b3b6.firebaseapp.com",
  projectId: "splitright-4b3b6",
  storageBucket: "splitright-4b3b6.firebasestorage.app",
  messagingSenderId: "1072116058750",
  appId: "1:1072116058750:web:5abe9330765af6e2a0e62f"
};

const app = initializeApp(firebaseConfig)

export const auth    = getAuth(app)
export const db      = getFirestore(app)
export const storage = getStorage(app)
export default app
