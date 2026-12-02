
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const PROFILE_KEY = '@ush_kiz_profile';
const PASSWORD_KEY = 'ush_kiz_password';

export interface Profile {
  name?: string;
  phone?: string;
  email?: string;
  identifier?: string;
}

interface AuthContextType {
  phone: string;
  email: string;
  name: string;
  identifier: string;
  hasAccount: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;

  setAccountData: (
    identifier: string,
    password: string,
    profileData?: {
      name?: string;
      phone?: string;
      email?: string;
    }
  ) => Promise<void>;

  loginWithPassword: (
    inputIdentifier: string,
    inputPassword: string
  ) => Promise<boolean>;

  logout: () => void;

  changePassword: (
    oldPass: string,
    newPass: string
  ) => Promise<{ ok: boolean; message: string }>;

  sendRecoveryCode: (
    inputPhone: string
  ) => { ok: boolean; code?: string; message: string };

  resetPasswordWithCode: (
    inputCode: string,
    expectedCode: string,
    newPass: string
  ) => Promise<{ ok: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

const normalizeIdentifier = (value: string) => {
  const trimmed = value.trim();

  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }

  return trimmed.replace(/\D/g, '');
};

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [hasAccount, setHasAccount] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAccount();
  }, []);

  const loadAccount = async () => {
    try {
      const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);
      const savedPassword = await SecureStore.getItemAsync(PASSWORD_KEY);

      if (savedProfile) {
        const profile: Profile = JSON.parse(savedProfile);

        const savedIdentifier =
          profile.identifier ||
          profile.phone ||
          profile.email ||
          '';

        setName(profile.name || '');
        setPhone(profile.phone || '');
        setEmail(profile.email || '');
        setIdentifier(savedIdentifier);

        setHasAccount(Boolean(savedPassword && savedIdentifier));
      } else {
        setHasAccount(false);
      }

      setIsAuthenticated(false);
    } catch (error) {
      console.log('Аккаунтты жүктеу қатесі:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setAccountData = async (
    newIdentifier: string,
    newPassword: string,
    profileData?: {
      name?: string;
      phone?: string;
      email?: string;
    }
  ) => {
    const cleanIdentifier = normalizeIdentifier(newIdentifier);

    if (!cleanIdentifier || !newPassword) {
      throw new Error('Тіркелу мәліметтерін толтырыңыз');
    }

    if (newPassword.length < 6) {
      throw new Error('Құпиясөз кемінде 6 таңбадан тұруы керек');
    }

    const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);

    const oldProfile: Profile = savedProfile
      ? JSON.parse(savedProfile)
      : {};

    const updatedProfile: Profile = {
      ...oldProfile,
      name: profileData?.name?.trim() || oldProfile.name || '',
      phone: profileData?.phone?.trim() || (
        cleanIdentifier.includes('@') ? oldProfile.phone || '' : newIdentifier.trim()
      ),
      email: profileData?.email?.trim().toLowerCase() || (
        cleanIdentifier.includes('@') ? cleanIdentifier : oldProfile.email || ''
      ),
      identifier: cleanIdentifier,
    };

    await AsyncStorage.setItem(
      PROFILE_KEY,
      JSON.stringify(updatedProfile)
    );

    await SecureStore.setItemAsync(
      PASSWORD_KEY,
      newPassword
    );

    setName(updatedProfile.name || '');
    setPhone(updatedProfile.phone || '');
    setEmail(updatedProfile.email || '');
    setIdentifier(cleanIdentifier);
    setHasAccount(true);
    setIsAuthenticated(true);
  };

  const loginWithPassword = async (
    inputIdentifier: string,
    inputPassword: string
  ): Promise<boolean> => {
    try {
      const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);
      const savedPassword = await SecureStore.getItemAsync(PASSWORD_KEY);

      if (!savedProfile || !savedPassword) {
        return false;
      }

      const profile: Profile = JSON.parse(savedProfile);

      const savedIdentifier = normalizeIdentifier(
        profile.identifier ||
        profile.phone ||
        profile.email ||
        ''
      );

      const enteredIdentifier = normalizeIdentifier(inputIdentifier);

      if (
        enteredIdentifier === savedIdentifier &&
        inputPassword === savedPassword
      ) {
        setIdentifier(savedIdentifier);
        setName(profile.name || '');
        setPhone(profile.phone || '');
        setEmail(profile.email || '');
        setHasAccount(true);
        setIsAuthenticated(true);

        return true;
      }

      return false;
    } catch (error) {
      console.log('Кіру қатесі:', error);
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const changePassword = async (
    oldPass: string,
    newPass: string
  ) => {
    if (!oldPass || !newPass) {
      return {
        ok: false,
        message: 'Барлық өрісті толтырыңыз',
      };
    }

    const savedPassword =
      await SecureStore.getItemAsync(PASSWORD_KEY);

    if (oldPass !== savedPassword) {
      return {
        ok: false,
        message: 'Ескі құпиясөз дұрыс емес',
      };
    }

    if (newPass.length < 6) {
      return {
        ok: false,
        message: 'Жаңа құпиясөз кемінде 6 таңбадан тұруы керек',
      };
    }

    await SecureStore.setItemAsync(PASSWORD_KEY, newPass);

    return {
      ok: true,
      message: 'Құпиясөз сәтті жаңартылды',
    };
  };

  const sendRecoveryCode = (inputPhone: string) => {
    const cleanInput = normalizeIdentifier(inputPhone);
    const cleanSaved = normalizeIdentifier(phone);

    if (!cleanInput) {
      return {
        ok: false,
        message: 'Телефон нөмірін енгізіңіз',
      };
    }

    if (cleanInput !== cleanSaved) {
      return {
        ok: false,
        message: 'Телефон нөмірі сәйкес келмейді',
      };
    }

    // Демонстрациялық код. Нақты SMS жіберілмейді.
    const generatedCode = Math.floor(
      1000 + Math.random() * 9000
    ).toString();

    return {
      ok: true,
      code: generatedCode,
      message: 'Демонстрациялық код жасалды',
    };
  };

  const resetPasswordWithCode = async (
    inputCode: string,
    expectedCode: string,
    newPass: string
  ) => {
    if (inputCode.trim() !== expectedCode) {
      return {
        ok: false,
        message: 'Растау коды қате',
      };
    }

    if (newPass.length < 6) {
      return {
        ok: false,
        message: 'Жаңа құпиясөз кемінде 6 таңбадан тұруы керек',
      };
    }

    await SecureStore.setItemAsync(
      PASSWORD_KEY,
      newPass
    );

    return {
      ok: true,
      message: 'Жаңа құпиясөз сақталды',
    };
  };

  return (
    <AuthContext.Provider
      value={{
        phone,
        email,
        name,
        identifier,
        hasAccount,
        isAuthenticated,
        isLoading,
        setAccountData,
        loginWithPassword,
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
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
}
