import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Modal,
} from 'react-native';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  signInWithEmailAndPassword,
} from 'firebase/auth';

import {
  doc,
  getDoc,
} from 'firebase/firestore';

import {
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';

import {
  useNavigation,
} from '@react-navigation/native';

import {
  LinearGradient,
} from 'expo-linear-gradient';

import {
  KeyboardAwareScrollView,
} from 'react-native-keyboard-aware-scroll-view';

import {
  auth,
  db,
} from '../../services/firebase';

import { theme } from '../../styles/theme';

import {
  RootStackParamList,
} from '../../routes';

type NavigationProps =
  NativeStackNavigationProp<
    RootStackParamList,
    'Login'
  >;

export default function LoginScreen() {

  const navigation =
    useNavigation<NavigationProps>();

  const [email, setEmail] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [modalVisible, setModalVisible] =
    useState(false);

  const [modalTitle, setModalTitle] =
    useState('');

  const [modalMessage, setModalMessage] =
    useState('');

  const [modalType, setModalType] =
    useState<'success' | 'error'>(
      'error',
    );

  function openModal(
    title: string,
    message: string,
    type: 'success' | 'error',
  ) {

    setModalTitle(title);

    setModalMessage(message);

    setModalType(type);

    setModalVisible(true);

  }

  async function handleLogin() {

    if (!email.trim()) {

      openModal(
        'Email obrigatório',
        'Digite seu email.',
        'error',
      );

      return;

    }

    if (!password.trim()) {

      openModal(
        'Senha obrigatória',
        'Digite sua senha.',
        'error',
      );

      return;

    }

    try {

      setLoading(true);

      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );

      const user =
        userCredential.user;

      const userDoc =
        await getDoc(
          doc(
            db,
            'users',
            user.uid,
          ),
        );

      const role =
        userDoc.data()?.role;

 if (role === 'admin') {

  navigation.navigate(
    'DashboardAdmin',
  );

} else if (
  role === 'worker'
) {

  navigation.navigate(
    'DashboardPrefeitura',
  );

} else {

  navigation.navigate(
    'Home',
  );

}

    } catch (error: any) {

      console.log(error);

      openModal(
        'Erro no login',
        'Email ou senha inválidos.',
        'error',
      );

    } finally {

      setLoading(false);

    }

  }
    return (
    <>
      <KeyboardAwareScrollView
        style={styles.wrapper}
        contentContainerStyle={
          styles.container
        }
        enableOnAndroid
        enableAutomaticScroll
        extraScrollHeight={20}
        extraHeight={20}
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={
          false
        }
      >
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
        />

        <Text style={styles.title}>
          GovFlow
        </Text>

        <Text style={styles.subtitle}>
          Gestão inteligente de demandas públicas
        </Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor="#777"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Senha"
            secureTextEntry={
              !showPassword
            }
            placeholderTextColor="#777"
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            onPress={() =>
              setShowPassword(
                !showPassword,
              )
            }
          >
            <Ionicons
              name={
                showPassword
                  ? 'eye'
                  : 'eye-off'
              }
              size={24}
              color="#999"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleLogin}
          disabled={loading}
          style={{
            opacity:
              loading ? 0.7 : 1,
          }}
        >
          <LinearGradient
            colors={[
              '#7C3AED',
              '#2563EB',
            ]}
            style={styles.button}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text
                style={
                  styles.buttonText
                }
              >
                Entrar
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate(
              'Register',
            )
          }
        >
          <Text style={styles.link}>
            Não possui conta? Criar conta
          </Text>
        </TouchableOpacity>
      </KeyboardAwareScrollView>

      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Ionicons
              name={
                modalType ===
                'success'
                  ? 'checkmark-circle'
                  : 'close-circle'
              }
              size={72}
              color={
                modalType ===
                'success'
                  ? '#22C55E'
                  : '#EF4444'
              }
            />

            <Text style={styles.modalTitle}>
              {modalTitle}
            </Text>

            <Text
              style={styles.modalMessage}
            >
              {modalMessage}
            </Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() =>
                setModalVisible(false)
              }
            >
              <Text
                style={
                  styles.modalButtonText
                }
              >
                Fechar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor:
      theme.colors.background,
  },

  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 60,
  },

  logo: {
    width: 90,
    height: 90,
    alignSelf: 'center',
    marginBottom: 24,
    borderRadius: 20,
  },

  title: {
    color: theme.colors.text,
    fontSize: 42,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitle: {
    color:
      theme.colors.textSecondary,
    textAlign: 'center',
    fontSize: 16,
    marginTop: 8,
    marginBottom: 40,
  },

  input: {
    backgroundColor:
      theme.colors.input,
    color: theme.colors.text,
    padding: 18,
    borderRadius: 18,
    marginBottom: 18,
    fontSize: 16,
  },

  passwordContainer: {
    backgroundColor:
      theme.colors.input,
    borderRadius: 18,
    marginBottom: 18,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent:
      'space-between',
  },

  passwordInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 16,
    paddingVertical: 18,
  },

  button: {
    padding: 18,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 8,
  },

  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  link: {
    color:
      theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 28,
    fontSize: 16,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor:
      'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  modalContainer: {
    width: '100%',
    backgroundColor:
      theme.colors.card,
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
  },

  modalTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 18,
  },

  modalMessage: {
    color: '#CBD5E1',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 14,
  },

  modalButton: {
    width: '100%',
    backgroundColor:
      theme.colors.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 24,
  },

  modalButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});