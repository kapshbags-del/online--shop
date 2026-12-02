import React, { useState } from 'react';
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

export default function ChangePasswordScreen({ navigation }: any) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSavePassword = async () => {
    if (!newPassword.trim() || !confirmPassword.trim()) {
      Alert.alert('Қате', 'Жаңа құпиясөзді екі рет енгізіңіз.');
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
      const profile = raw ? JSON.parse(raw) : {};

      if (profile.password && profile.password !== oldPassword) {
        Alert.alert('Қате', 'Көне құпиясөз дұрыс емес.');
        return;
      }

      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          ...profile,
          password: newPassword,
        })
      );

      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');

      Alert.alert('Сәтті', 'Құпиясөз жаңартылды.', [
        {
          text: 'Жарайды',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.log('Құпиясөзді өзгерту қатесі:', error);
      Alert.alert('Қате', 'Құпиясөзді сақтау мүмкін болмады.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color="#222" />
          <Text style={styles.backText}>Артқа</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Құпиясөзді өзгерту</Text>
        <Text style={styles.subtitle}>
          Көне құпиясөзді растап, жаңа құпиясөз қойыңыз.
        </Text>

        <Text style={styles.label}>Көне құпиясөз</Text>
        <TextInput
          style={styles.input}
          placeholder="Көне құпиясөзді енгізіңіз"
          placeholderTextColor="#AAAAAA"
          secureTextEntry
          value={oldPassword}
          onChangeText={setOldPassword}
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

        <Text style={styles.label}>Жаңа құпиясөзді қайталаңыз</Text>
        <TextInput
          style={styles.input}
          placeholder="Жаңа құпиясөзді қайта жазыңыз"
          placeholderTextColor="#AAAAAA"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.disabled]}
          onPress={handleSavePassword}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Сақталуда...' : 'Сақтау'}
          </Text>
        </TouchableOpacity>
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
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    marginBottom: 18,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 6,
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#222',
    marginBottom: 10,
  },
  saveButton: {
    height: 54,
    backgroundColor: '#53B175',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  disabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
