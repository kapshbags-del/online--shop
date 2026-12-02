
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function SignUpScreen({ navigation }: any) {
  const { setAccountData } = useAuth();

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const cleanName = name.trim();
    const cleanIdentifier = identifier.trim();

    if (!cleanName || !cleanIdentifier || !password || !confirmPassword) {
      Alert.alert('Қате', 'Барлық өрістерді толтырыңыз.');
      return;
    }

    const isEmail = cleanIdentifier.includes('@');

    if (isEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(cleanIdentifier)) {
        Alert.alert('Қате', 'Gmail мекенжайын дұрыс енгізіңіз.');
        return;
      }
    } else {
      const digits = cleanIdentifier.replace(/\D/g, '');

      if (digits.length < 10) {
        Alert.alert('Қате', 'Телефон нөмірін дұрыс енгізіңіз.');
        return;
      }
    }

    if (password.length < 6) {
      Alert.alert('Қате', 'Пароль кемінде 6 таңбадан тұруы керек.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Қате', 'Парольдер бірдей емес.');
      return;
    }

    try {
      setLoading(true);

      await setAccountData(
        cleanIdentifier,
        password,
        {
          name: cleanName,
          phone: isEmail ? '' : cleanIdentifier,
          email: isEmail ? cleanIdentifier : '',
        }
      );

      Alert.alert(
        'Сәтті!',
        'Тіркелу аяқталды. Қош келдіңіз!',
        [
          {
            text: 'Жалғастыру',
            onPress: () => navigation.replace('Main'),
          },
        ]
      );
    } catch (error) {
      console.error('Тіркелу қатесі:', error);
      Alert.alert('Қате', 'Тіркелу кезінде қате пайда болды.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={25} color="#222" />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Text style={styles.logo}>🛒</Text>
            <Text style={styles.brand}>ҮШ ҚЫЗ MARKET</Text>
          </View>

          <Text style={styles.title}>Тіркелу</Text>
          <Text style={styles.subtitle}>
            Жеке аккаунтыңызды жасаңыз
          </Text>

          <Text style={styles.label}>Аты-жөніңіз</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={20} color="#777" />
            <TextInput
              style={styles.input}
              placeholder="Атыңызды енгізіңіз"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          <Text style={styles.label}>Телефон немесе Gmail</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="person-circle-outline" size={20} color="#777" />
            <TextInput
              style={styles.input}
              placeholder="Телефон нөмірі немесе Gmail"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
            />
          </View>

          <Text style={styles.label}>Пароль ойлап табыңыз</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#777" />
            <TextInput
              style={styles.input}
              placeholder="Кемінде 6 таңба"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={21}
                color="#777"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Парольді қайталаңыз</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#777" />
            <TextInput
              style={styles.input}
              placeholder="Парольді қайта енгізіңіз"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              <Ionicons
                name={
                  showConfirmPassword
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={21}
                color="#777"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.registerButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.registerButtonText}>Тіркелу</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>
              Аккаунтыңыз бар ма?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.loginLink}> Кіру</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingBottom: 35,
  },
  backButton: {
    marginTop: 10,
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 25,
  },
  logo: {
    fontSize: 55,
  },
  brand: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#27834A',
    marginTop: 5,
  },
  title: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 7,
  },
  subtitle: {
    fontSize: 15,
    color: '#888',
    marginBottom: 25,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 15,
  },
  inputContainer: {
    height: 55,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: '#222',
  },
  registerButton: {
    height: 55,
    backgroundColor: '#27834A',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  loginText: {
    color: '#777',
    fontSize: 14,
  },
  loginLink: {
    color: '#27834A',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
