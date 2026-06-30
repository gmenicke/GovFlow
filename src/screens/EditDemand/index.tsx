import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';

import * as ImagePicker
from 'expo-image-picker';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import {
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';

import {
  doc,
  getDoc,
  updateDoc,
} from 'firebase/firestore';

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';

import {
  db,
  storage,
} from '../../services/firebase';

import {
  RootStackParamList,
} from '../../routes';

import {
  theme,
} from '../../styles/theme';

type RouteProps =
  RouteProp<
    RootStackParamList,
    'EditDemand'
  >;

type NavigationProps =
  NativeStackNavigationProp<
    RootStackParamList
  >;

export default function EditDemandScreen() {

  const navigation =
    useNavigation<NavigationProps>();

  const route =
    useRoute<RouteProps>();

  const { demandId } =
    route.params;

  const [loading,
    setLoading] =
    useState(true);

  const [saving,
    setSaving] =
    useState(false);

  const [uploading,
    setUploading] =
    useState(false);

  const [title,
    setTitle] =
    useState('');

  const [category,
    setCategory] =
    useState('');

  const [description,
    setDescription] =
    useState('');

  const [status,
    setStatus] =
    useState('');

  const [priority,
    setPriority] =
    useState('');

  const [observation,
    setObservation] =
    useState('');

  const [completionImage,
    setCompletionImage] =
    useState('');

  const [modalVisible,
    setModalVisible] =
    useState(false);

  const [modalTitle,
    setModalTitle] =
    useState('');

  const [modalMessage,
    setModalMessage] =
    useState('');

  function openModal(
    title: string,
    message: string,
  ) {

    setModalTitle(title);

    setModalMessage(message);

    setModalVisible(true);

  }

  async function loadDemand() {

    try {

      const snapshot =
        await getDoc(
          doc(
            db,
            'demands',
            demandId,
          ),
        );

      if (!snapshot.exists()) {

        openModal(
          'Erro',
          'Solicitação não encontrada.',
        );

        return;

      }

      const data =
        snapshot.data();

      setTitle(
        data.title ?? '',
      );

      setCategory(
        data.category ?? '',
      );

      setDescription(
        data.description ?? '',
      );

      setStatus(
        data.status ?? 'Aberto',
      );

      setPriority(
        data.priority ?? 'Baixa',
      );

      setObservation(
        data.workerObservation ?? '',
      );

      setCompletionImage(
        data.completionImage ?? '',
      );

    } catch (error) {

      console.log(error);

      openModal(
        'Erro',
        'Não foi possível carregar a solicitação.',
      );

    } finally {

      setLoading(false);

    }

  }

  useEffect(() => {

    loadDemand();

  }, []);

  async function pickCompletionImage() {

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (
      permission.status !==
      'granted'
    ) {

      openModal(
        'Permissão necessária',
        'Permita acessar as fotos.',
      );

      return;

    }

    const result =
      await ImagePicker.launchImageLibraryAsync({

        mediaTypes:
          ImagePicker.MediaTypeOptions.Images,

        quality: 0.8,

      });

    if (
      result.canceled
    ) return;

    try {

      setUploading(true);

      const asset =
        result.assets[0];

      const response =
        await fetch(asset.uri);

      const blob =
        await response.blob();

     const imageRef =
  ref(
    storage,
    `completed/${demandId}.jpg`,
  );

      await uploadBytes(
        imageRef,
        blob,
      );

      const url =
        await getDownloadURL(
          imageRef,
        );

      setCompletionImage(
        url,
      );

    } catch (error) {

      console.log(error);

      openModal(
        'Erro',
        'Falha ao enviar imagem.',
      );

    } finally {

      setUploading(false);

    }

  }

  async function handleSave() {

    try {

      setSaving(true);

      if (
  status === 'Resolvido'
  &&
  completionImage === ''
) {

  openModal(
    'Foto obrigatória',
    'Adicione uma foto da conclusão da obra.',
  );

  setSaving(false);

  return;

}
      await updateDoc(
        doc(
          db,
          'demands',
          demandId,
        ),
        {

          status,

          priority,

          workerObservation:
            observation,

          completionImage,

          finishedAt:
            status ===
            'Resolvido'
              ? new Date().toISOString()
              : null,

          updatedAt:
            new Date().toISOString(),

        },
      );

      openModal(
        'Sucesso',
        'Solicitação atualizada com sucesso.',
      );

    } catch (error) {

      console.log(error);

      openModal(
        'Erro',
        'Não foi possível salvar.',
      );

    } finally {

      setSaving(false);

    }

  }

  if (loading) {

    return (

      <View
        style={styles.loading}
      >

        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

      </View>

    );

  }

  return (
        <>

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.header}>

          <TouchableOpacity
            onPress={() =>
              navigation.goBack()
            }
          >

            <Ionicons
              name="arrow-back"
              size={28}
              color="#FFF"
            />

          </TouchableOpacity>

          <Text
            style={styles.title}
          >
            Editar Solicitação
          </Text>

        </View>

        <Text style={styles.label}>
          Título
        </Text>

        <TextInput
          value={title}
          editable={false}
          style={styles.disabledInput}
        />

        <Text style={styles.label}>
          Categoria
        </Text>

        <TextInput
          value={category}
          editable={false}
          style={styles.disabledInput}
        />

        <Text style={styles.label}>
          Descrição
        </Text>

        <TextInput
          value={description}
          editable={false}
          multiline
          style={[
            styles.disabledInput,
            {
              height: 120,
            },
          ]}
        />

        <Text style={styles.label}>
          Status
        </Text>

        <TouchableOpacity
          style={styles.selector}
          onPress={() => {

            if (
              status === 'Aberto'
            ) {

              setStatus(
                'Em andamento',
              );

            } else if (
              status ===
              'Em andamento'
            ) {

              setStatus(
                'Resolvido',
              );

            } else {

              setStatus(
                'Aberto',
              );

            }

          }}
        >

          <Text
            style={styles.selectorText}
          >
            {status}
          </Text>

          <Ionicons
            name="chevron-down"
            size={20}
            color="#FFF"
          />

        </TouchableOpacity>

        <Text style={styles.label}>
          Prioridade
        </Text>

        <TouchableOpacity
          style={styles.selector}
          onPress={() => {

            if (
              priority ===
              'Baixa'
            ) {

              setPriority(
                'Média',
              );

            } else if (
              priority ===
              'Média'
            ) {

              setPriority(
                'Alta',
              );

            } else {

              setPriority(
                'Baixa',
              );

            }

          }}
        >

          <Text
            style={styles.selectorText}
          >
            {priority}
          </Text>

          <Ionicons
            name="chevron-down"
            size={20}
            color="#FFF"
          />

        </TouchableOpacity>

        <Text style={styles.label}>
          Observações
        </Text>

        <TextInput
          value={observation}
          onChangeText={
            setObservation
          }
          multiline
          placeholder="Descreva o serviço executado..."
          placeholderTextColor="#777"
          style={styles.textArea}
        />

        <Text style={styles.label}>
          Foto da conclusão
        </Text>

        <TouchableOpacity
          style={styles.imageButton}
          onPress={
            pickCompletionImage
          }
          disabled={uploading}
        >

          {
            uploading
            ? (
              <ActivityIndicator
                color="#FFF"
              />
            )
            : (
              <>
                <Ionicons
                  name="camera"
                  size={24}
                  color="#FFF"
                />

                <Text
                  style={
                    styles.imageButtonText
                  }
                >
                  Adicionar foto
                </Text>
              </>
            )
          }

        </TouchableOpacity>

        {
          completionImage !== ''
          && (

            <Image
              source={{
                uri:
                  completionImage,
              }}
              style={styles.preview}
            />

          )
        }

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >

          {
            saving
            ? (
              <ActivityIndicator
                color="#FFF"
              />
            )
            : (
              <>
                <Ionicons
                  name="save"
                  size={22}
                  color="#FFF"
                />

                <Text
                  style={
                    styles.saveText
                  }
                >
                  Salvar Alterações
                </Text>
              </>
            )
          }

        </TouchableOpacity>

      </ScrollView>

      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
      >

        <View
          style={styles.modalOverlay}
        >

          <View
            style={styles.modalContainer}
          >

            <Ionicons
              name="checkmark-circle"
              size={70}
              color="#22C55E"
            />

            <Text
              style={styles.modalTitle}
            >
              {modalTitle}
            </Text>

            <Text
              style={styles.modalMessage}
            >
              {modalMessage}
            </Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {

                setModalVisible(
                  false,
                );

                navigation.goBack();

              }}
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

  container: {
    flex: 1,
    backgroundColor:
      theme.colors.background,
    padding: 24,
  },

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:
      theme.colors.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 30,
    gap: 16,
  },

  title: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
  },

  label: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 18,
  },

  disabledInput: {
    backgroundColor:
      theme.colors.card,
    color: '#CBD5E1',
    borderRadius: 18,
    padding: 18,
    fontSize: 16,
  },

  selector: {
    backgroundColor:
      '#1E293B',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  selectorText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  textArea: {
    backgroundColor:
      theme.colors.card,
    color: '#FFF',
    borderRadius: 18,
    padding: 18,
    minHeight: 140,
    textAlignVertical: 'top',
    fontSize: 16,
  },

  imageButton: {
    backgroundColor:
      '#2563EB',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },

  imageButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  preview: {
    width: '100%',
    height: 230,
    borderRadius: 22,
    marginTop: 20,
    marginBottom: 10,
  },

  saveButton: {
    backgroundColor:
      '#2563EB',
    marginTop: 30,
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 40,
  },

  saveText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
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
    borderRadius: 26,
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
      '#2563EB',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 24,
  },

  modalButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

});