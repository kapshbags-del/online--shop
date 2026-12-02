
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function VerifyPinScreen({ navigation }: any) {
  const { verifyPin, logout } = useAuth();

  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (pin.length !== 4) {
      Alert.alert('PIN-код', '4 таңбалы кодты толық енгізіңіз');
      return;
    }

    try {
      setLoading(true);

      const success = await verifyPin(pin);

      if (success) {
        navigation.replace('Main');
      } else {
        setPin('');
        Alert.alert('Қате PIN-код', 'PIN-код дұрыс емес. Қайта енгізіңіз.');
      }
    } catch (error) {
      Alert.alert('Қате', 'PIN-кодты тексеру мүмкін болмады');
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setPin('');
    logout();
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="shield-checkmark-outline"
            size={45}
            color="#53B175"
          />
        </View>

        <Text style={styles.title}>Қауіпсіздік тексеруі</Text>

        <Text style={styles.subtitle}>
          Аккаунтыңызға кіру үшін өзіңіздің 4 таңбалы PIN-кодыңызды енгізіңіз
        </Text>

        <TextInput
          style={styles.pinInput}
          value={pin}
          onChangeText={(value) =>
            setPin(value.replace(/\D/g, '').slice(0, 4))
          }
          placeholder="• • • •"
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          autoFocus
        />

        <Text style={styles.counter}>
          {pin.length}/4 таңба
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={handleVerify}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Тексерілуде...' : 'Растау және кіру'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
        >
          <Ionicons name="arrow-back" size={18} color="#53B175" />
          <Text style={styles.backText}>Кіру бетіне қайту</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EAF6EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222222',
    textAlign: 'center',
  },
  subtitle: {
    color: '#888888',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 30,
  },
  pinInput: {
    width: '75%',
    height: 65,
    borderWidth: 1.5,
    borderColor: '#53B175',
    borderRadius: 14,
    backgroundColor: '#F7FBF7',
    fontSize: 25,
    textAlign: 'center',
    letterSpacing: 12,
  },
  counter: {
    color: '#999999',
    marginTop: 10,
    marginBottom: 25,
  },
  button: {
    width: '100%',
    height: 55,
    backgroundColor: '#53B175',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 25,
    padding: 10,
  },
  backText: {
    color: '#53B175',
    fontWeight: '600',
  },
});
