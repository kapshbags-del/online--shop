import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export type Profile = {
  name: string;
  phone: string;
  email: string;
  identifier?: string;
};

type AuthContextType = {
  name: string;
  phone: string;
  email: string;
  identifier: string;
  hasAccount: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;

  setAccountData: (
    identifier: string,
    password: string,
    pin: string,
    profileData: Profile
  ) => Promise<void>;

  loginWithPassword: (
    identifier: string,
    password: string
  ) => Promise<boolean>;

  verifyPin: (pin: string) => Promise<boolean>;

  logout: () => void;

  changePassword: (
    oldPassword: string,
    newPassword: string
  ) => Promise<boolean>;

  sendRecoveryCode: (identifier: string) => Promise<string>;

  resetPasswordWithCode: (
    code: string,
    newPassword: string
  ) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PROFILE_KEY = '@ush_kiz_profile';
const PASSWORD_KEY = 'ush_kiz_password';
const PIN_KEY = 'ush_kiz_pin';

const normalizeIdentifier = (value: string) => {
  const trimmed = value.trim();

  return trimmed.includes('@')
    ? trimmed.toLowerCase()
    : trimmed.replace(/\D/g, '');
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>({
    name: '',
    phone: '',
    email: '',
  });

  const [identifier, setIdentifier] = useState('');
  const [hasAccount, setHasAccount] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');

  useEffect(() => {
    const loadAccount = async () => {
      try {
        const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);

        if (savedProfile) {
          const parsed: Profile = JSON.parse(savedProfile);

          setProfile(parsed);
          setIdentifier(parsed.identifier || parsed.email || parsed.phone || '');
          setHasAccount(true);
        }
      } catch (error) {
        console.log('Аккаунтты жүктеу қатесі:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAccount();
  }, []);

  // Жаңа аккаунт тіркеу
  const setAccountData = async (
    inputIdentifier: string,
    password: string,
    pin: string,
    profileData: Profile
  ) => {
    const cleanIdentifier = normalizeIdentifier(inputIdentifier);

    const updatedProfile = {
      ...profileData,
      identifier: cleanIdentifier,
    };

    await AsyncStorage.setItem(
      PROFILE_KEY,
      JSON.stringify(updatedProfile)
    );

    await SecureStore.setItemAsync(PASSWORD_KEY, password);
    await SecureStore.setItemAsync(PIN_KEY, pin);

    setProfile(updatedProfile);
    setIdentifier(cleanIdentifier);
    setHasAccount(true);
    setIsAuthenticated(true);
  };

  // Телефон/Gmail және құпиясөзді тексеру
  const loginWithPassword = async (
    inputIdentifier: string,
    inputPassword: string
  ) => {
    try {
      const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);
      const savedPassword = await SecureStore.getItemAsync(PASSWORD_KEY);

      if (!savedProfile || !savedPassword) {
        return false;
      }

      const parsed: Profile = JSON.parse(savedProfile);

      const savedIdentifier = normalizeIdentifier(
        parsed.identifier || parsed.email || parsed.phone || ''
      );

      const enteredIdentifier = normalizeIdentifier(inputIdentifier);

      if (
        savedIdentifier !== enteredIdentifier ||
        savedPassword !== inputPassword
      ) {
        return false;
      }

      setProfile(parsed);
      setIdentifier(savedIdentifier);

      // PIN расталмайынша аккаунтқа кіргізбейміз
      setIsAuthenticated(false);

      return true;
    } catch (error) {
      console.log('Кіру қатесі:', error);
      return false;
    }
  };

  // 4 таңбалы PIN-кодты тексеру
  const verifyPin = async (inputPin: string) => {
    try {
      const savedPin = await SecureStore.getItemAsync(PIN_KEY);

      if (!savedPin || savedPin !== inputPin) {
        return false;
      }

      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.log('PIN тексеру қатесі:', error);
      return false;
    }
  };

  // Аккаунттан шығу
  const logout = () => {
    setIsAuthenticated(false);
  };

  // Құпиясөзді өзгерту
  const changePassword = async (
    oldPassword: string,
    newPassword: string
  ) => {
    const savedPassword = await SecureStore.getItemAsync(PASSWORD_KEY);

    if (!savedPassword || savedPassword !== oldPassword) {
      return false;
    }

    await SecureStore.setItemAsync(PASSWORD_KEY, newPassword);
    return true;
  };

  // Құпиясөзді қалпына келтірудің жергілікті демо-коды
  const sendRecoveryCode = async (inputIdentifier: string) => {
    const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);

    if (!savedProfile) {
      return '';
    }

    const parsed: Profile = JSON.parse(savedProfile);
    const savedIdentifier = normalizeIdentifier(
      parsed.identifier || parsed.email || parsed.phone || ''
    );

    if (savedIdentifier !== normalizeIdentifier(inputIdentifier)) {
      return '';
    }

    const code = String(
      Math.floor(100000 + Math.random() * 900000)
    );

    setRecoveryCode(code);
    setRecoveryIdentifier(savedIdentifier);

    // Бұл код тек жергілікті тестілеуге арналған.
    console.log('Демо қалпына келтіру коды:', code);

    return code;
  };

  const resetPasswordWithCode = async (
    code: string,
    newPassword: string
  ) => {
    if (!recoveryCode || code !== recoveryCode) {
      return false;
    }

    if (!recoveryIdentifier || newPassword.length < 6) {
      return false;
    }

    await SecureStore.setItemAsync(PASSWORD_KEY, newPassword);

    setRecoveryCode('');
    setRecoveryIdentifier('');

    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        name: profile.name,
        phone: profile.phone,
        email: profile.email,
        identifier,
        hasAccount,
        isAuthenticated,
        isLoading,
        setAccountData,
        loginWithPassword,
        verifyPin,
        logout,
        changePassword,
        sendRecoveryCode,
        resetPasswordWithCode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth AuthProvider ішінде қолданылуы керек');
  }

  return context;
}