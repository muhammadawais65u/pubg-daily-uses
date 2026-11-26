import type { Firestore } from 'firebase/firestore';
import { firebaseConfig, firebaseReady } from './firebase-config';

// Firestore lazy-load hota hai — config paste na ho to firebase bundle load hi nahi hota.
let dbPromise: Promise<Firestore | null> | null = null;

export function getDb(): Promise<Firestore | null> {
  if (!firebaseReady) return Promise.resolve(null);
  if (!dbPromise) {
    dbPromise = Promise.all([import('firebase/app'), import('firebase/firestore')])
      .then(([app, fs]) => fs.getFirestore(app.initializeApp(firebaseConfig)))
      .catch(() => null);
  }
  return dbPromise;
}
