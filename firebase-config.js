/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Which Firebase project Phone Party talks to. This is NOT a password: every
// Firebase web app has it in its code. Safety comes from the database rules
// (see FIREBASE-SETUP.md). Reuses the same free project as the watch tracker.
//
// IMPORTANT: databaseURL is the ONE line you may need to fix. When you turn on
// Realtime Database in the Firebase console, it shows the URL at the top of the
// Data tab (it looks like https://....firebaseio.com or https://....firebasedatabase.app).
// If it is different from the line below, paste the real one in.
window.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyA8ISxlSKnww7sc4-ncXC85KhIlE2y7W4g',
  authDomain: 'watched-trackewatch-trackerr.firebaseapp.com',
  databaseURL: 'https://watched-trackewatch-trackerr-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'watched-trackewatch-trackerr',
  storageBucket: 'watched-trackewatch-trackerr.firebasestorage.app',
  messagingSenderId: '252564349027',
  appId: '1:252564349027:web:1d8c70530dc36a24915856',
};
