import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData,
} from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBjoxRZdtu9Y5Iq_1Tj2r59FzQZnHAuKZU",
  authDomain: "chatapp-d0885.firebaseapp.com",
  projectId: "chatapp-d0885",
  storageBucket: "chatapp-d0885.firebasestorage.app",
  messagingSenderId: "241804534212",
  appId: "1:241804534212:web:f3c2420f869f7e79888491",
  measurementId: "G-697W240XG5"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

export const messagesCollection =
  collection(db, "messages") as CollectionReference<DocumentData>;

export {
  auth,
  db,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  onAuthStateChanged,
};
