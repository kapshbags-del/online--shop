import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }: any) {
  const { loginWithPassword, hasAccount } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!identifier.trim() || !password) {
      Alert.alert('Қате', 'Телефон/Gmail және құпиясөзді енгізіңіз');
      return;
    }

    try {
      setLoading(true);

      const success = await loginWithPassword(
        identifier,
        password
      );

      if (success) {
        // Құпиясөзден кейін PIN бетіне өтеді
        navigation.navigate('VerifyPin');
      } else {
        Alert.alert(
          'Кіру мүмкін болмады',
          'Телефон/Gmail немесе құпиясөз дұрыс емес.'
        );
      }
    } catch (error) {
      Alert.alert('Қате', 'Кіру кезінде қате пайда болды');
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={22} color="#222" />
          </TouchableOpacity>

          <Text style={styles.logo}>🛒</Text>

          <Text style={styles.title}>Қош келдіңіз!</Text>

          <Text style={styles.subtitle}>
            Аккаунтыңызға кіру үшін деректеріңізді енгізіңіз
          </Text>

          {!hasAccount && (
            <Text style={styles.noAccount}>
              Бұл құрылғыда тіркелген аккаунт жоқ.
              Алдымен тіркеліңіз.
            </Text>
          )}

          <TextInput
            style={styles.input}
            placeholder="Телефон немесе Gmail"
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Құпиясөз"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.forgotButton}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotText}>
              Құпиясөзді ұмыттыңыз ба?
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              (!hasAccount || loading) && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={!hasAccount || loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Тексерілуде...' : 'Кіру'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('SignUp')}
          >
            <Text style={styles.registerText}>
              Аккаунтыңыз жоқ па? Тіркелу
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
  },
  backButton: {
    position: 'absolute',
    top: 15,
    left: 24,
  },
  logo: {
    fontSize: 52,
    textAlign: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#222',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  noAccount: {
    color: '#D97706',
    backgroundColor: '#FFF7E6',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    height: 55,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: '#FAFAFA',
    fontSize: 15,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotText: {
    color: '#53B175',
    fontWeight: '600',
  },
  button: {
    height: 55,
    backgroundColor: '#53B175',
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerText: {
    color: '#53B175',
    textAlign: 'center',
    marginTop: 25,
    fontWeight: '600',
  },
});