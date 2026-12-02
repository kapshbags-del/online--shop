
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="basket" size={75} color="#53B175" />
          </View>

          <Text style={styles.logoText}>ҮШ ҚЫЗ MARKET</Text>
          <Text style={styles.subtitle}>Жаңа өнімдер — әрқашан қолжетімді!</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Қош келдіңіз!</Text>

          <Text style={styles.description}>
            Сүйікті өнімдеріңізді таңдап, тапсырысыңызды
            ыңғайлы түрде рәсімдеңіз.
          </Text>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.loginButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>Кіру</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('SignUp')}
          >
            <Text style={styles.registerText}>Тіркелу</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.guestButton}
            onPress={() => navigation.replace('Main')}
          >
            <Text style={styles.guestText}>
              Қонақ ретінде жалғастыру
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F8F1',
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-evenly',
    paddingHorizontal: 25,
    paddingVertical: 25,
  },

  logoContainer: {
    alignItems: 'center',
  },

  logoCircle: {
    width: 145,
    height: 145,
    borderRadius: 75,
    backgroundColor: '#E1F1E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  logoText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2E7D32',
  },

  subtitle: {
    fontSize: 14,
    color: '#829080',
    marginTop: 10,
  },

  textContainer: {
    alignItems: 'center',
    marginVertical: 25,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#263328',
    marginBottom: 12,
  },

  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#718071',
    textAlign: 'center',
  },

  buttons: {
    width: '100%',
    gap: 15,
  },

  loginButton: {
    height: 58,
    backgroundColor: '#53B175',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loginText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  registerButton: {
    height: 58,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#53B175',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },

  registerText: {
    color: '#53B175',
    fontSize: 18,
    fontWeight: 'bold',
  },

  guestButton: {
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },

  guestText: {
    color: '#718071',
    fontSize: 15,
    fontWeight: '600',
  },
});
