import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = '@ush_kiz_profile';

export default function ForgotPasswordScreen({ navigation, route }: any) {
  const initialPhone = route?.params?.phone || '';

  const [inputPhone, setInputPhone] = useState(initialPhone);
  const [sentCode, setSentCode] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadSavedPhone = async () => {
      if (initialPhone) return;
      try {
        const raw = await AsyncStorage.getItem(PROFILE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.phone) {
            setInputPhone(parsed.phone);
          }
        }
      } catch (error) {
        console.log('Телефонды оқу қатесі:', error);
      }
    };

    loadSavedPhone();
  }, [initialPhone]);

  const handleSendCode = async () => {
    const cleanInput = inputPhone.replace(/\D/g, '');
    if (cleanInput.length < 10) {
      Alert.alert('Қате', 'Телефон нөмірін дұрыс енгізіңіз.');
      return;
    }

    try {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const savedClean = String(parsed.phone || '').replace(/\D/g, '');
        if (savedClean && savedClean !== cleanInput) {
          Alert.alert(
            'Сәйкес емес',
            'Бұл телефон нөмірі сақталған профильге сәйкес келмейді.'
          );
          return;
        }
      }

      const generatedCode = Math.floor(1000 + Math.random() * 9000).toString();
      setSentCode(generatedCode);
      setCodeInput('');

      Alert.alert(
        'Растау коды жіберілді',
        `Телефон нөміріңізге код жіберілді: ${generatedCode}`
      );
    } catch (error) {
      console.log('Код жіберу қатесі:', error);
      Alert.alert('Қате', 'Код жіберу кезінде қате пайда болды.');
    }
  };

  const handleReset = async () => {
    if (!sentCode) {
      Alert.alert('Қате', 'Алдымен телефон нөміріне код жіберіңіз.');
      return;
    }

    if (codeInput.trim() !== sentCode) {
      Alert.alert('Қате', 'Растау коды дұрыс емес.');
      return;
    }

    if (newPassword.length < 4) {
      Alert.alert('Қате', 'Жаңа құпиясөз кемінде 4 таңбадан тұруы керек.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Қате', 'Жаңа құпиясөздер бірдей емес.');
      return;
    }

    try {
      setLoading(true);
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      const currentProfile = raw ? JSON.parse(raw) : {};

      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          ...currentProfile,
          name: currentProfile.name || 'Қолданушы',
          phone: currentProfile.phone || inputPhone.trim(),
          email: currentProfile.email || '',
          password: newPassword,
        })
      );

      Alert.alert(
        'Құпиясөз жаңартылды',
        'Жаңа құпиясөз сақталды. Енді кіру бетіне өтіп, жаңа құпиясөзбен кіре аласыз.',
        [
          {
            text: 'Кіру бетіне өту',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch (error) {
      console.log('Құпиясөзді қалпына келтіру қатесі:', error);
      Alert.alert('Қате', 'Жаңа құпиясөзді сақтау мүмкін болмады.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#222" />
          <Text style={styles.backText}>Артқа</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Құпиясөзді қалпына келтіру</Text>
        <Text style={styles.subtitle}>
          Телефон нөміріңізге келген 4 таңбалы кодты жазып, жаңа құпиясөз қойыңыз.
        </Text>

        <Text style={styles.label}>Телефон нөмірі</Text>
        <TextInput
          style={styles.input}
          placeholder="+7 777 000 00 00"
          placeholderTextColor="#AAAAAA"
          keyboardType="phone-pad"
          value={inputPhone}
          onChangeText={setInputPhone}
        />

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={handleSendCode}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryText}>
            {sentCode ? 'Кодты қайта жіберу' : 'Код жіберу'}
          </Text>
        </TouchableOpacity>

        {sentCode && (
          <>
            <Text style={styles.label}>Растау коды</Text>
            <TextInput
              style={styles.input}
              placeholder="4 таңбалы код"
              placeholderTextColor="#AAAAAA"
              keyboardType="number-pad"
              maxLength={4}
              value={codeInput}
              onChangeText={setCodeInput}
            />

            <Text style={styles.label}>Жаңа құпиясөз</Text>
            <TextInput
              style={styles.input}
              placeholder="Жаңа құпиясөзді енгізіңіз"
              placeholderTextColor="#AAAAAA"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <Text style={styles.label}>Жаңа құпиясөзді растаңыз</Text>
            <TextInput
              style={styles.input}
              placeholder="Жаңа құпиясөзді қайта жазыңыз"
              placeholderTextColor="#AAAAAA"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />

            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.disabled]}
              onPress={handleReset}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryText}>
                {loading ? 'Сақталуда...' : 'Растау және сақтау'}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9F8',
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    marginBottom: 20,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#777',
    lineHeight: 19,
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 6,
  },
  input: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
    fontSize: 15,
    color: '#222',
  },
  secondaryBtn: {
    backgroundColor: '#EAF6EC',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 18,
  },
  secondaryText: {
    color: '#2E7D4B',
    fontWeight: 'bold',
    fontSize: 15,
  },
  primaryBtn: {
    backgroundColor: '#53B175',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  disabled: {
    opacity: 0.6,
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
