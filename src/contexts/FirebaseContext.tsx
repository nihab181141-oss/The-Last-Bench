import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirestoreOfflineError,
  OperationType,
} from '../lib/firebase';
import { Ambassador, clampStr, UserProfile } from '../types/domain';

const BOOTSTRAP_ADMIN_EMAIL = 'nihabalmahjabin@gmail.com';

interface FirebaseContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  ambassadorProfile: Ambassador | null;
  isAdmin: boolean;
  authReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshProfiles: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [ambassadorProfile, setAmbassadorProfile] = useState<Ambassador | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const loadProfiles = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setUserProfile(null);
      setAmbassadorProfile(null);
      setIsAdmin(false);
      return;
    }

    const uid = firebaseUser.uid;
    const isBootstrap =
      firebaseUser.emailVerified && firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

    let adminAccess = isBootstrap;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (adminSnap.exists()) {
        adminAccess = true;
      }
    } catch {
      // Non-admin or offline check; keep bootstrap value
    }
    setIsAdmin(adminAccess);

    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setUserProfile(userSnap.data() as UserProfile);
      } else if (firebaseUser.emailVerified) {
        const newProfile = {
          uid,
          email: clampStr(firebaseUser.email || 'member@thelastbench.bd', 200),
          displayName: clampStr(firebaseUser.displayName || 'TLB Member', 120),
          phone: clampStr(firebaseUser.phoneNumber || '', 32),
          role: (adminAccess ? 'admin' : 'customer') as UserProfile['role'],
          schoolId: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setUserProfile({ ...newProfile, createdAt: new Date(), updatedAt: new Date() });
      }
    } catch (error) {
      if (!isFirestoreOfflineError(error)) {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }
    }

    try {
      const ambSnap = await getDoc(doc(db, 'ambassadors', uid));
      if (ambSnap.exists()) {
        setAmbassadorProfile(ambSnap.data() as Ambassador);
      } else {
        setAmbassadorProfile(null);
      }
    } catch {
      setAmbassadorProfile(null);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await loadProfiles(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadProfiles]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUserProfile(null);
    setAmbassadorProfile(null);
    setIsAdmin(false);
  }, []);

  const refreshProfiles = useCallback(async () => {
    await loadProfiles(auth.currentUser);
  }, [loadProfiles]);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        userProfile,
        ambassadorProfile,
        isAdmin,
        authReady,
        signInWithGoogle,
        signOutUser,
        refreshProfiles,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
