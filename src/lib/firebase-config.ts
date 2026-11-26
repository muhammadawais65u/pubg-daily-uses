// Firebase config — console.firebase.google.com pe free project banao,
// Firestore enable karo, aur ye values paste karo.
// Ye values public hoti hain — koi secret nahi hai (Firebase web config aisa hi hota hai).
// Jab tak PASTE_... rahega, app localStorage pe chalega (offline, koi sync nahi).
export const firebaseConfig = {
  apiKey: 'AIzaSyDcRmZD3ROHJzgGs0Cord0m3KMVyPXfQjE',
  authDomain: 'pubgmobile-b23fa.firebaseapp.com',
  projectId: 'pubgmobile-b23fa',
  storageBucket: 'pubgmobile-b23fa.firebasestorage.app',
  messagingSenderId: '230283092397',
  appId: '1:230283092397:web:260da11c7c45dc99b5c124',
};

export const firebaseReady = !firebaseConfig.apiKey.startsWith('PASTE');
