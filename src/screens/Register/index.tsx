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

import MaskInput from 'react-native-mask-input';

import {
  KeyboardAwareScrollView,
} from 'react-native-keyboard-aware-scroll-view';

import {
  createUserWithEmailAndPassword,
} from 'firebase/auth';

import {
  doc,
  setDoc,
  query,
  where,
  getDocs,
  collection,
} from 'firebase/firestore';

import {
  useNavigation,
} from '@react-navigation/native';

import {
  LinearGradient,
} from 'expo-linear-gradient';

import { auth, db } from '../../services/firebase';

import { theme } from '../../styles/theme';

import {
  validateCPF,
} from '../../utils/validateCpf';

import {
  validatePhone,
} from '../../utils/validatePhone';

export default function RegisterScreen() {
  const navigation = useNavigation<any>();

  const [name, setName] =
    useState('');

  const [email, setEmail] =
    useState('');

  const [cpf, setCpf] =
    useState('');

  const [phone, setPhone] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState('');

  const [loading, setLoading] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  /*
    Modal customizado.
  */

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

  const [
    showLoginButton,
    setShowLoginButton,
  ] = useState(false);

  function openModal(
    title: string,
    message: string,
    type: 'success' | 'error',
    loginButton = false,
  ) {
    setModalTitle(title);

    setModalMessage(message);

    setModalType(type);

    setShowLoginButton(loginButton);

    setModalVisible(true);
  }

  async function handleRegister() {
console.log('BOTAO REGISTRAR');
    if (!name.trim()) {
      openModal(
        'Nome obrigatório',
        'Digite seu nome completo.',
        'error',
      );

      return;
    }

    console.log('PASSOU NOME');

    if (!email.trim()) {
      openModal(
        'Email obrigatório',
        'Digite seu email.',
        'error',
      );

      return;
    }

        console.log('PASSOU EMAIL');


    if (!email.includes('@')) {
      openModal(
        'Email inválido',
        'Digite um email válido.',
        'error',
      );

      return;
    }

    if (!cpf.trim()) {
      openModal(
        'CPF obrigatório',
        'Digite seu CPF.',
        'error',
      );

      return;
    }

    console.log('CPF:', cpf);
console.log(
  'VALIDA CPF:',
  validateCPF(cpf),
);

    if (!validateCPF(cpf)) {
      openModal(
        'CPF inválido',
        'Digite um CPF válido.',
        'error',
      );

      return;
    }
    console.log('PASSOU CPF');

    /*
      Verifica CPF já cadastrado.
    */
console.log('ANTES QUERY CPF');

const cpfQuery = query(
  collection(db, 'users'),
  where('cpf', '==', cpf),
);

let cpfSnapshot;

try {

  cpfSnapshot =
    await getDocs(cpfQuery);

  console.log(
    'GETDOCS FUNCIONOU',
  );

} catch (error) {

  console.log(
    'ERRO GETDOCS:',
    error,
  );

  openModal(
    'Erro',
    'Falha ao consultar CPF.',
    'error',
  );

  return;
}

console.log('DEPOIS GETDOCS');

console.log(
  'DOCUMENTOS ENCONTRADOS:',
  cpfSnapshot.size,
);

if (!cpfSnapshot.empty) {

  openModal(
    'Dados já cadastrados',
    'Já existe uma conta com esse CPF.',
    'error',
    true,
  );

  return;
}

if (!phone.trim()) {

  openModal(
    'Telefone obrigatório',
    'Digite seu telefone.',
    'error',
  );

  return;
}

if (!validatePhone(phone)) {

  openModal(
    'Telefone inválido',
    'Digite um telefone válido.',
    'error',
  );

  return;
}

console.log('PASSOU TELEFONE');

    if (!password.trim()) {
      openModal(
        'Senha obrigatória',
        'Digite uma senha.',
        'error',
      );

      return;
    }

    console.log('PASSOU SENHA');

    if (password.length < 6) {
      openModal(
        'Senha fraca',
        'A senha deve possuir no mínimo 6 caracteres.',
        'error',
      );

      return;
    }

    if (!confirmPassword.trim()) {
      openModal(
        'Confirme sua senha',
        'Digite novamente sua senha.',
        'error',
      );

      return;
    }

    if (password !== confirmPassword) {
      openModal(
        'Senhas diferentes',
        'As senhas não coincidem.',
        'error',
      );

      return;
    }

   try {
       setLoading(true);

console.log('ANTES AUTH');

      const userCredential =
      
        await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        console.log('DEPOIS AUTH');

      const user =
        userCredential.user;

      await setDoc(
        doc(db, 'users', user.uid),
        {
          name,
          email,
          cpf,
          phone,

          createdAt:
            new Date().toISOString(),
        },
      );

      openModal(
        'Conta criada',
        'Seu cadastro foi realizado com sucesso.',
        'success',
      );

    } catch (error: any) {

      console.log(
  'ERRO:',
  error.code,
);

console.log(
  'MENSAGEM:',
  error.message,
);

      /*
        Email já cadastrado.
      */

      if (
        error.code ===
        'auth/email-already-in-use'
      ) {
        openModal(
          'Dados já cadastrados',
          'Já existe uma conta com esse email ou CPF. Faça login para continuar.',
          'error',
          true,
        );

        return;
      }

      /*
        Erro genérico.
      */

      openModal(
        'Erro no cadastro',
        'Não foi possível criar sua conta.',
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
        extraScrollHeight={140}
        extraHeight={140}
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
          Criar Conta
        </Text>

        <TextInput
          placeholder="Nome completo"
          placeholderTextColor="#777"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          placeholder="Email"
          placeholderTextColor="#777"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <MaskInput
          placeholder="CPF"
          placeholderTextColor="#777"
          style={styles.input}
          value={cpf}
          onChangeText={setCpf}
          keyboardType="numeric"
          mask={[
            /\d/,
            /\d/,
            /\d/,
            '.',
            /\d/,
            /\d/,
            /\d/,
            '.',
            /\d/,
            /\d/,
            /\d/,
            '-',
            /\d/,
            /\d/,
          ]}
        />

        <MaskInput
          placeholder="Telefone"
          placeholderTextColor="#777"
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          mask={[
            '(',
            /\d/,
            /\d/,
            ')',
            ' ',
            /\d/,
            /\d/,
            /\d/,
            /\d/,
            /\d/,
            '-',
            /\d/,
            /\d/,
            /\d/,
            /\d/,
          ]}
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

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Confirmar senha"
            secureTextEntry={
              !showConfirmPassword
            }
            placeholderTextColor="#777"
            style={styles.passwordInput}
            value={confirmPassword}
            onChangeText={
              setConfirmPassword
            }
          />

          <TouchableOpacity
            onPress={() =>
              setShowConfirmPassword(
                !showConfirmPassword,
              )
            }
          >
            <Ionicons
              name={
                showConfirmPassword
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
          onPress={handleRegister}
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
                Criar conta
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
        >
          <Text style={styles.link}>
            Já possui conta? Entrar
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

            {showLoginButton && (
              <TouchableOpacity
                style={
                  styles.loginButton
                }
                onPress={() => {
                  setModalVisible(
                    false,
                  );

                  navigation.goBack();
                }}
              >
                <Text
                  style={
                    styles.loginButtonText
                  }
                >
                  Ir para login
                </Text>
              </TouchableOpacity>
            )}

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

    paddingBottom: 120,
  },

  logo: {
    width: 90,

    height: 90,

    borderRadius: 20,

    alignSelf: 'center',

    marginBottom: 24,
  },

  title: {
    color: theme.colors.text,

    fontSize: 38,

    fontWeight: 'bold',

    textAlign: 'center',

    marginBottom: 32,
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

    justifyContent: 'space-between',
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

    marginBottom: 20,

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

  loginButton: {
    width: '100%',

    backgroundColor: '#22C55E',

    padding: 16,

    borderRadius: 16,

    alignItems: 'center',

    marginTop: 24,
  },

  loginButtonText: {
    color: '#FFF',

    fontSize: 16,

    fontWeight: 'bold',
  },
});