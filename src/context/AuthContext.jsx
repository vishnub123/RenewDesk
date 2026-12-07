import { createContext, useState, useEffect, useRef } from 'react';
import { INIT_OWNERS } from '../data/seed';
import { defaultSettings } from '../data/seed';
import { parseGoogleToken } from '../utils/googleAuth';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '../utils/firebaseClient';

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [owner, setOwnerState] = useState(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(true);
  const [owners, setOwners] = useState([]);
  const ownersRef = useRef([]);
  const resettingLegacyEmailRef = useRef(null);
  const [allClientsData, setAllClientsData] = useState({});
  const [allSettingsData, setAllSettingsData] = useState({});

  // Load from localStorage on mount
  useEffect(() => {
    const savedOwners = localStorage.getItem('subtrack_owners');
    const savedClientsData = localStorage.getItem('subtrack_clients');
    const savedSettingsData = localStorage.getItem('subtrack_settings');
    
    let parsedOwners = INIT_OWNERS;
    if (savedOwners) {
      try {
        parsedOwners = JSON.parse(savedOwners);
      } catch (e) {
        console.error('Error loading owners:', e);
      }
    }
    setOwners(parsedOwners);
    ownersRef.current = parsedOwners;

    // Initialize clients and settings
    let clients = {};
    let settings = {};
    
    if (savedClientsData) {
      try {
        clients = JSON.parse(savedClientsData);
      } catch (e) {
        console.error('Error loading clients:', e);
      }
    }
    
    if (savedSettingsData) {
      try {
        settings = JSON.parse(savedSettingsData);
      } catch (e) {
        console.error('Error loading settings:', e);
      }
    }

    // Ensure all owners have entries
    parsedOwners.forEach(owner => {
      if (!clients[owner.id]) {
        clients[owner.id] = [];
      }
      if (!settings[owner.id]) {
        settings[owner.id] = defaultSettings(owner.businessType || 'other');
      }
    });

    setAllClientsData(clients);
    setAllSettingsData(settings);

    setRememberMe(localStorage.getItem('subtrack_rememberMe') === 'true');

    const restoreOwner = firebaseUser => {
      if (firebaseUser?.email) {
        if (resettingLegacyEmailRef.current === firebaseUser.email.toLowerCase()) {
          setOwnerState(null);
          localStorage.removeItem('subtrack_currentOwner');
          setLoading(false);
          return;
        }
        const matchingOwner = ownersRef.current.find(
          savedOwner => savedOwner.email?.toLowerCase() === firebaseUser.email.toLowerCase()
        );
        if (matchingOwner) {
          setOwnerState(matchingOwner);
          localStorage.setItem('subtrack_currentOwner', JSON.stringify(matchingOwner));
        } else {
          setOwnerState(null);
          localStorage.removeItem('subtrack_currentOwner');
        }
      } else {
        const savedCurrentOwner = localStorage.getItem('subtrack_currentOwner');
        try {
          const currentOwner = savedCurrentOwner ? JSON.parse(savedCurrentOwner) : null;
          if (currentOwner?.authMethod === 'google') {
            setOwnerState(currentOwner);
          } else {
            setOwnerState(null);
            localStorage.removeItem('subtrack_currentOwner');
          }
        } catch (e) {
          console.error('Error restoring session:', e);
          setOwnerState(null);
          localStorage.removeItem('subtrack_currentOwner');
        }
      }
      setLoading(false);
    };

    if (isFirebaseConfigured()) {
      return onAuthStateChanged(getFirebaseAuth(), restoreOwner);
    }
    restoreOwner(null);
  }, []);

  // Persist owners whenever they change
  useEffect(() => {
    if (owners.length > 0) {
      localStorage.setItem('subtrack_owners', JSON.stringify(owners));
    }
  }, [owners]);

  // Persist current owner whenever it changes
  useEffect(() => {
    if (owner) {
      localStorage.setItem('subtrack_currentOwner', JSON.stringify(owner));
    } else {
      localStorage.removeItem('subtrack_currentOwner');
    }
  }, [owner]);

  // Persist clients data
  useEffect(() => {
    if (Object.keys(allClientsData).length > 0) {
      localStorage.setItem('subtrack_clients', JSON.stringify(allClientsData));
    }
  }, [allClientsData]);

  // Persist settings data
  useEffect(() => {
    if (Object.keys(allSettingsData).length > 0) {
      localStorage.setItem('subtrack_settings', JSON.stringify(allSettingsData));
    }
  }, [allSettingsData]);

  const setOwner = (newOwner) => {
    setOwnerState(newOwner);
    if (rememberMe && newOwner) {
      localStorage.setItem('subtrack_rememberMe', 'true');
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured() && getFirebaseAuth().currentUser) {
      await firebaseSignOut(getFirebaseAuth());
    }
    setOwnerState(null);
    localStorage.removeItem('subtrack_currentOwner');
    localStorage.removeItem('subtrack_rememberMe');
  };

  const replaceOwner = (updatedOwner) => {
    const updatedOwners = ownersRef.current.map(existingOwner =>
      existingOwner.id === updatedOwner.id ? updatedOwner : existingOwner
    );
    ownersRef.current = updatedOwners;
    setOwners(updatedOwners);
    if (owner?.id === updatedOwner.id) {
      setOwner(updatedOwner);
    }
  };

  const addOwner = (newOwnerData) => {
    const newOwner = {
      id: newOwnerData.id || Math.random().toString(36).substr(2, 9),
      ...newOwnerData
    };
    
    const updatedOwners = [...ownersRef.current, newOwner];
    ownersRef.current = updatedOwners;
    setOwners(updatedOwners);
    
    // Initialize empty clients and settings for new owner
    setAllClientsData(prev => ({
      ...prev,
      [newOwner.id]: []
    }));
    
    setAllSettingsData(prev => ({
      ...prev,
      [newOwner.id]: defaultSettings(newOwner.businessType || 'other')
    }));
    
    return newOwner;
  };

  const registerEmailOwner = async ({ ownerName, businessName, businessType, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (ownersRef.current.some(existingOwner => existingOwner.email?.toLowerCase() === normalizedEmail)) {
      throw new Error('Email already registered');
    }

    const credential = await createUserWithEmailAndPassword(
      getFirebaseAuth(),
      normalizedEmail,
      password
    );
    const newOwner = {
      id: credential.user.uid,
      ownerName,
      businessName,
      businessType,
      email: normalizedEmail,
      authMethod: 'email'
    };
    addOwner(newOwner);
    setOwner(newOwner);
    return newOwner;
  };

  const signInWithEmail = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const legacyOwner = ownersRef.current.find(
      existingOwner => existingOwner.email?.toLowerCase() === normalizedEmail
    );
    const auth = getFirebaseAuth();
    let credential;

    try {
      credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    } catch (error) {
      const invalidCredentials = [
        'auth/invalid-credential',
        'auth/invalid-login-credentials',
        'auth/user-not-found',
        'auth/wrong-password'
      ].includes(error.code);
      if (!invalidCredentials || !legacyOwner || legacyOwner.password !== password) {
        throw error;
      }
      credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
    }

    const matchedOwner = ownersRef.current.find(
      existingOwner => existingOwner.email?.toLowerCase() === credential.user.email?.toLowerCase()
    );
    if (!matchedOwner) {
      await firebaseSignOut(auth);
      throw new Error('This email has no RenewDesk business profile on this device. Use the device where the account was created or migrate the PIN account.');
    }

    const { password: legacyPassword, ...ownerWithoutPassword } = matchedOwner;
    const signedInOwner = { ...ownerWithoutPassword, authMethod: 'email' };
    if (legacyPassword || matchedOwner.authMethod !== 'email') {
      replaceOwner(signedInOwner);
    }
    setOwner(signedInOwner);
    return signedInOwner;
  };

  const migratePinOwner = async ({ businessName, pin, email, password }) => {
    const existingOwner = ownersRef.current.find(
      candidate => candidate.businessName.trim().toLowerCase() === businessName.trim().toLowerCase()
        && String(candidate.pin) === String(pin)
    );
    if (!existingOwner) {
      throw new Error('Business name or PIN is incorrect.');
    }
    if (existingOwner.email && existingOwner.authMethod !== 'pin') {
      throw new Error('This account already has an email login. Sign in with that email instead.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (ownersRef.current.some(candidate =>
      candidate.id !== existingOwner.id && candidate.email?.toLowerCase() === normalizedEmail
    )) {
      throw new Error('Email already registered');
    }

    await createUserWithEmailAndPassword(getFirebaseAuth(), normalizedEmail, password);
    const { pin: oldPin, password: oldPassword, ...ownerWithoutCredentials } = existingOwner;
    const migratedOwner = {
      ...ownerWithoutCredentials,
      email: normalizedEmail,
      authMethod: 'email'
    };
    replaceOwner(migratedOwner);
    setOwner(migratedOwner);
    return migratedOwner;
  };

  const resetPassword = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) throw new Error('Enter your email address.');

    const auth = getFirebaseAuth();
    const legacyOwner = ownersRef.current.find(
      existingOwner => existingOwner.email?.toLowerCase() === normalizedEmail
        && typeof existingOwner.password === 'string'
    );
    let newlyCreatedUser = null;

    if (legacyOwner) {
      resettingLegacyEmailRef.current = normalizedEmail;
      const randomBytes = crypto.getRandomValues(new Uint8Array(32));
      const temporaryPassword = `${Array.from(randomBytes, byte => byte.toString(16).padStart(2, '0')).join('')}Aa1!`;
      try {
        const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, temporaryPassword);
        newlyCreatedUser = credential.user;
      } catch (error) {
        if (error.code !== 'auth/email-already-in-use') {
          resettingLegacyEmailRef.current = null;
          throw error;
        }
      }
    }

    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      if (legacyOwner) {
        const { password: legacyPassword, ...ownerWithoutPassword } = legacyOwner;
        replaceOwner({ ...ownerWithoutPassword, authMethod: 'email' });
      }
    } catch (error) {
      if (newlyCreatedUser) {
        try {
          await deleteUser(newlyCreatedUser);
        } catch (cleanupError) {
          console.error('Could not remove temporary Firebase account after reset email failure:', cleanupError);
        }
      }
      throw error;
    } finally {
      try {
        if (newlyCreatedUser && auth.currentUser?.uid === newlyCreatedUser.uid) {
          await firebaseSignOut(auth);
        }
      } finally {
        resettingLegacyEmailRef.current = null;
      }
    }
  };

  const handleGoogleSignIn = (googleData) => {
    const userData = parseGoogleToken(googleData);
    if (!userData) return null;

    // Check if user already exists with this email
    let existingOwner = owners.find(o => o.email && o.email.toLowerCase() === userData.email.toLowerCase());
    
    if (existingOwner) {
      // Login with existing Google account
      setRememberMe(true);
      setOwner(existingOwner);
      return existingOwner;
    } else {
      // Auto-register with Google
      const newOwner = {
        id: userData.id,
        ownerName: userData.name,
        businessName: userData.name + "'s Business",
        businessType: 'other',
        email: userData.email,
        picture: userData.picture,
        authMethod: 'google'
      };
      
      addOwner(newOwner);
      setRememberMe(true);
      setOwner(newOwner);
      return newOwner;
    }
  };

  const updateOwner = (updatedOwner) => {
    replaceOwner(updatedOwner);
  };

  const getClientData = () => allClientsData[owner?.id] || [];
  const setClientData = (data) => {
    setAllClientsData(prev => ({
      ...prev,
      [owner.id]: data
    }));
  };

  const getSettingsData = () => allSettingsData[owner?.id] || defaultSettings(owner?.businessType || 'other');
  const setSettingsData = (data) => {
    setAllSettingsData(prev => ({
      ...prev,
      [owner.id]: data
    }));
  };

  const value = {
    owner,
    setOwner,
    logout,
    owners,
    addOwner,
    updateOwner,
    handleGoogleSignIn,
    rememberMe,
    setRememberMe,
    loading,
    registerEmailOwner,
    signInWithEmail,
    migratePinOwner,
    resetPassword,
    // Client and settings management
    allClientsData,
    setAllClientsData,
    allSettingsData,
    setAllSettingsData,
    getClientData,
    setClientData,
    getSettingsData,
    setSettingsData
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
