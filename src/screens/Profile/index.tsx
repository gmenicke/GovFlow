import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';

import {
  sendPasswordResetEmail,
  signOut,
  deleteUser,
} from 'firebase/auth';

import {
  useNavigation,
} from '@react-navigation/native';

import {
  auth,
  db,
  storage,
} from '../../services/firebase';

import { theme } from '../../styles/theme';

export default function ProfileScreen() {

  const navigation =
    useNavigation<any>();

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [name, setName] =
    useState('');

  const [email, setEmail] =
    useState('');

  const [phone, setPhone] =
    useState('');

  const [role, setRole] =
    useState('');

  const [photoUrl, setPhotoUrl] =
    useState('');

  /*
    Carrega dados.
  */

  async function loadUserData() {

    try {

      const userId =
        auth.currentUser?.uid;

      if (!userId) {
        return;
      }

      const userRef =
        doc(db, 'users', userId);

      const userSnap =
        await getDoc(userRef);

      if (userSnap.exists()) {

        const data =
          userSnap.data();

        setName(
          data.name || '',
        );

        setEmail(
          data.email || '',
        );

        setPhone(
          data.phone || '',
        );

        setRole(
          data.role || 'citizen',
        );

        setPhotoUrl(
          data.photoUrl || '',
        );
      }

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  }

  /*
    Upload avatar.
  */

  async function handlePickImage() {

    try {

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {

        Alert.alert(
          'Permissão necessária',
          'Permita acesso à galeria.',
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes:
            ['images'],

          allowsEditing: true,

          quality: 1,
        });

      if (result.canceled) {
        return;
      }

      setSaving(true);

      const imageUri =
        result.assets[0].uri;

      const response =
        await fetch(imageUri);

      const blob =
        await response.blob();

      const userId =
        auth.currentUser?.uid;

      if (!userId) {
        return;
      }

      const storageRef =
        ref(
          storage,
          `avatars/${userId}.jpg`,
        );

      await uploadBytes(
        storageRef,
        blob,
      );

      const downloadURL =
        await getDownloadURL(
          storageRef,
        );

      await updateDoc(
        doc(db, 'users', userId),
        {
          photoUrl:
            downloadURL,
        },
      );

      setPhotoUrl(
        downloadURL,
      );

      Alert.alert(
        'Foto atualizada',
        'Sua foto foi atualizada com sucesso.',
      );

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Erro',
        'Não foi possível atualizar a foto.',
      );

    } finally {

      setSaving(false);
    }
  }

  /*
    Salvar perfil.
  */

  async function handleSaveProfile() {

    try {

      setSaving(true);

      const userId =
        auth.currentUser?.uid;

      if (!userId) {
        return;
      }

      await updateDoc(
        doc(db, 'users', userId),
        {
          name,
          phone,
        },
      );

      Alert.alert(
        'Perfil atualizado',
        'Suas informações foram salvas.',
      );

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Erro',
        'Não foi possível salvar.',
      );

    } finally {

      setSaving(false);
    }
  }

  /*
    Redefinir senha.
  */

  async function handleResetPassword() {

    try {

      if (!email) {
        return;
      }

      await sendPasswordResetEmail(
        auth,
        email,
      );

      Alert.alert(
        'Email enviado',
        'Verifique seu email para redefinir sua senha.',
      );

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Erro',
        'Não foi possível enviar email.',
      );
    }
  }

  /*
    Logout.
  */

  async function handleLogout() {

    try {

      await signOut(auth);

      navigation.reset({
        index: 0,

        routes: [
          {
            name: 'Login',
          },
        ],
      });

    } catch (error) {

      console.log(error);
    }
  }

  /*
    Excluir conta.
  */

  function handleDeleteAccount() {

    Alert.alert(
      'Excluir conta',
      'Tem certeza que deseja excluir sua conta?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },

        {
          text: 'Excluir',
          style: 'destructive',

          onPress: async () => {

            try {

              const user =
                auth.currentUser;

              if (!user) {
                return;
              }

              await deleteDoc(
                doc(
                  db,
                  'users',
                  user.uid,
                ),
              );

              await deleteUser(user);

              navigation.reset({
                index: 0,

                routes: [
                  {
                    name: 'Login',
                  },
                ],
              });

            } catch (error) {

              console.log(error);

              Alert.alert(
                'Erro',
                'Faça login novamente antes de excluir sua conta.',
              );
            }
          },
        },
      ],
    );
  }

  useEffect(() => {

    loadUserData();

  }, []);

  if (loading) {

    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#FFF"
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingBottom: 60,
      }}
      showsVerticalScrollIndicator={
        false
      }
    >

      <TouchableOpacity
        style={styles.backButton}
        onPress={() =>
          navigation.goBack()
        }
      >
        <Ionicons
          name="arrow-back"
          size={26}
          color="#FFF"
        />
      </TouchableOpacity>

      {/* FOTO */}

      <View style={styles.avatarContainer}>

        {
          photoUrl ? (

            <Image
              source={{
                uri: photoUrl,
              }}
              style={styles.avatar}
            />

          ) : (

            <View style={styles.avatarPlaceholder}>
              <Ionicons
                name="person"
                size={60}
                color="#FFF"
              />
            </View>

          )
        }

        <TouchableOpacity
          style={styles.changePhotoButton}
          onPress={
            handlePickImage
          }
          disabled={saving}
        >
          <Ionicons
            name="camera"
            size={20}
            color="#FFF"
          />

          <Text
            style={
              styles.changePhotoText
            }
          >
            Alterar foto
          </Text>
        </TouchableOpacity>

      </View>

      {/* INFO */}

      <Text style={styles.sectionTitle}>
        Informações
      </Text>

      <TextInput
        placeholder="Nome"
        placeholderTextColor="#777"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        placeholder="Email"
        placeholderTextColor="#777"
        style={[
          styles.input,
          styles.disabledInput,
        ]}
        editable={false}
        value={email}
      />

      <TextInput
        placeholder="Telefone"
        placeholderTextColor="#777"
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
      />

      <View style={styles.roleContainer}>
        <Ionicons
          name="shield-checkmark"
          size={20}
          color="#FFF"
        />

        <Text style={styles.roleText}>
          {
            role === 'admin'
              ? 'Administrador'
              : role ===
                'city_manager'
              ? 'Gestor'
              : 'Cidadão'
          }
        </Text>
      </View>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={
          handleSaveProfile
        }
        disabled={saving}
      >
        {
          saving ? (

            <ActivityIndicator color="#FFF" />

          ) : (

            <Text
              style={
                styles.saveButtonText
              }
            >
              Salvar alterações
            </Text>

          )
        }
      </TouchableOpacity>

      {/* SEGURANÇA */}

      <Text style={styles.sectionTitle}>
        Segurança
      </Text>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={
          handleResetPassword
        }
      >
        <Ionicons
          name="lock-closed"
          size={22}
          color="#FFF"
        />

        <Text style={styles.actionText}>
          Redefinir senha
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={handleLogout}
      >
        <Ionicons
          name="log-out"
          size={22}
          color="#FFF"
        />

        <Text style={styles.actionText}>
          Sair da conta
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={
          handleDeleteAccount
        }
      >
        <Ionicons
          name="trash"
          size={22}
          color="#FFF"
        />

        <Text style={styles.actionText}>
          Excluir conta
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  loadingContainer: {
    flex: 1,

    justifyContent: 'center',

    alignItems: 'center',

    backgroundColor:
      theme.colors.background,
  },

  container: {
    flex: 1,

    backgroundColor:
      theme.colors.background,

    padding: 24,
  },

  backButton: {
    marginTop: 60,

    marginBottom: 20,
  },

  avatarContainer: {
    alignItems: 'center',

    marginBottom: 40,
  },

  avatar: {
    width: 130,

    height: 130,

    borderRadius: 999,
  },

  avatarPlaceholder: {
    width: 130,

    height: 130,

    borderRadius: 999,

    backgroundColor:
      theme.colors.card,

    justifyContent: 'center',

    alignItems: 'center',
  },

  changePhotoButton: {
    marginTop: 20,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 10,

    backgroundColor:
      theme.colors.primary,

    paddingHorizontal: 20,

    paddingVertical: 14,

    borderRadius: 18,
  },

  changePhotoText: {
    color: '#FFF',

    fontWeight: 'bold',
  },

  sectionTitle: {
    color: '#FFF',

    fontSize: 24,

    fontWeight: 'bold',

    marginBottom: 20,

    marginTop: 10,
  },

  input: {
    backgroundColor:
      theme.colors.card,

    borderRadius: 20,

    padding: 18,

    color: '#FFF',

    fontSize: 16,

    marginBottom: 18,
  },

  disabledInput: {
    opacity: 0.6,
  },

  roleContainer: {
    backgroundColor:
      '#1E293B',

    borderRadius: 18,

    padding: 18,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 10,

    marginBottom: 20,
  },

  roleText: {
    color: '#FFF',

    fontWeight: 'bold',

    fontSize: 15,
  },

  saveButton: {
    backgroundColor:
      '#2563EB',

    padding: 18,

    borderRadius: 20,

    alignItems: 'center',

    marginBottom: 34,
  },

  saveButtonText: {
    color: '#FFF',

    fontWeight: 'bold',

    fontSize: 16,
  },

  actionButton: {
    backgroundColor:
      theme.colors.card,

    padding: 18,

    borderRadius: 20,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 12,

    marginBottom: 18,
  },

  deleteButton: {
    backgroundColor: '#DC2626',

    padding: 18,

    borderRadius: 20,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 12,

    marginBottom: 40,
  },

  actionText: {
    color: '#FFF',

    fontWeight: 'bold',

    fontSize: 16,
  },

});