import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, testFirestoreConnection } from '@/src/backend/firebase/client';
import type { AuthSession } from '@/src/types/user';

const BOOTSTRAPPED_ADMIN_EMAIL = 'chleij69@gmail.com';

const GUEST_SESSION: AuthSession = {
  mode: 'guest',
  uid: null,
  displayName: 'Guest Explorer',
  email: null,
  emailVerified: false,
  photoURL: null,
  role: 'explorer',
  isAdmin: false,
};

async function checkIsAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  if (!db) return false;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function signInWithGoogle(): Promise<AuthSession> {
  if (!auth || !isFirebaseConfigured) {
    throw new Error('Firebase authentication is not configured in this environment.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  const isAdmin = await checkIsAdmin(cred.user);
  return {
    mode: 'firebase',
    uid: cred.user.uid,
    displayName: cred.user.displayName || cred.user.email || 'Explorer',
    email: cred.user.email,
    emailVerified: cred.user.emailVerified,
    photoURL: cred.user.photoURL,
    role: isAdmin ? 'admin' : 'explorer',
    isAdmin,
  };
}

export async function signOutAccount(): Promise<void> {
  if (auth) {
    await signOut(auth);
  }
}

export function subscribeToAuthSession(callback: (session: AuthSession) => void): () => void {
  if (!auth || !isFirebaseConfigured) {
    callback(GUEST_SESSION);
    return () => {};
  }

  void testFirestoreConnection();

  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(GUEST_SESSION);
      return;
    }
    const isAdmin = await checkIsAdmin(user);
    callback({
      mode: 'firebase',
      uid: user.uid,
      displayName: user.displayName || user.email || 'Explorer',
      email: user.email,
      emailVerified: user.emailVerified,
      photoURL: user.photoURL,
      role: isAdmin ? 'admin' : 'explorer',
      isAdmin,
    });
  });
}
