
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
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
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    const cleanName = name.trim();
    const cleanIdentifier = identifier.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier);

    const normalizedIdentifier = isEmail
      ? cleanIdentifier.toLowerCase()
      : cleanIdentifier.replace(/\D/g, '');

    if (!cleanName || !cleanIdentifier || !password ||
        !confirmPassword || !pin || !confirmPin) {
      Alert.alert('Ескерту', 'Барлық жолды толтырыңыз.');
      return;
    }

    if (!isEmail && normalizedIdentifier.length < 10) {
      Alert.alert('Қате', 'Телефон нөмірін дұрыс енгізіңіз.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Қате', 'Құпиясөз кемінде 6 таңба болуы керек.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Қате', 'Құпиясөздер сәйкес емес.');
      return;
    }

    if (!/^\d{4}$/.test(pin)) {
      Alert.alert('Қате', 'PIN-код 4 саннан тұруы керек.');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('Қате', 'PIN-кодтар сәйкес емес.');
      return;
    }

    try {
      setLoading(true);

      await setAccountData(
        normalizedIdentifier,
        password,
        pin,
        {
          name: cleanName,
          phone: isEmail ? '' : normalizedIdentifier,
          email: isEmail ? normalizedIdentifier : '',
        }
      );

      navigation.replace('Main');
    } catch (error) {
      Alert.alert('Қате', 'Тіркелу сәтсіз аяқталды.');
      console.log(error);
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
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.back}
          >
            <Ionicons name="arrow-back" size={25} color="#26382D" />
          </TouchableOpacity>

          <Text style={styles.logo}>🛒</Text>
          <Text style={styles.title}>Тіркелу</Text>
          <Text style={styles.subtitle}>ҮШ ҚЫЗ MARKET</Text>

          <Text style={styles.label}>Аты-жөніңіз</Text>
          <TextInput
            style={styles.input}
            placeholder="Атыңызды енгізіңіз"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Телефон немесе Gmail</Text>
          <TextInput
            style={styles.input}
            placeholder="Телефон немесе Gmail"
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Құпиясөз</Text>
          <TextInput
            style={styles.input}
            placeholder="Кемінде 6 таңба"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Text style={styles.label}>Құпиясөзді қайталаңыз</Text>
          <TextInput
            style={styles.input}
            placeholder="Құпиясөзді қайталаңыз"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <Text style={styles.label}>4 таңбалы PIN-код</Text>
          <TextInput
            style={styles.input}
            placeholder="PIN-код"
            value={pin}
            onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, 4))}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
          />

          <Text style={styles.label}>PIN-кодты қайталаңыз</Text>
          <TextInput
            style={styles.input}
            placeholder="PIN-кодты қайталаңыз"
            value={confirmPin}
            onChangeText={(v) => setConfirmPin(v.replace(/\D/g, '').slice(0, 4))}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleSignUp}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Тіркелуде...' : 'Тіркелу'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>
              Аккаунтыңыз бар ма? Кіру
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8F5',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  back: {
    marginBottom: 20,
  },
  logo: {
    fontSize: 48,
    textAlign: 'center',
  },
  title: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#1D3326',
    textAlign: 'center',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#25864B',
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#26382D',
    marginTop: 13,
    marginBottom: 7,
  },
  input: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E7DF',
    borderRadius: 13,
    paddingHorizontal: 15,
    fontSize: 15,
    color: '#222',
  },
  button: {
    height: 55,
    backgroundColor: '#25864B',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  loginText: {
    textAlign: 'center',
    color: '#25864B',
    marginTop: 22,
    fontWeight: '600',
  },
});
