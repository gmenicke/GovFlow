import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  Image,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import * as Location from 'expo-location';

import MapView, {
  Marker,
  MapPressEvent,
} from 'react-native-maps';

import { Picker } from '@react-native-picker/picker';

import {
  addDoc,
  collection,
  getDocs,
} from 'firebase/firestore';

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  useNavigation,
} from '@react-navigation/native';

import {
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';

import {
  RootStackParamList,
} from '../../routes';

import {
  auth,
  db,
  storage,
} from '../../services/firebase';

import { theme } from '../../styles/theme';

interface Category {
  id: string;

  name: string;

  department: string;
}

type NavigationProps =
  NativeStackNavigationProp<
    RootStackParamList
  >;

export default function CreateDemandScreen() {

  const navigation =
    useNavigation<NavigationProps>();

  const [title, setTitle] =
    useState('');

  const [description, setDescription] =
    useState('');

  /*
    Endereço estruturado.
  */

  const [cep, setCep] =
    useState('');

  const [stateAddress, setStateAddress] =
    useState('');

  const [city, setCity] =
    useState('');

  const [district, setDistrict] =
    useState('');

  const [street, setStreet] =
    useState('');

  const [number, setNumber] =
    useState('');

  const [complement, setComplement] =
    useState('');

  const [imageUri, setImageUri] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [selectedCategory, setSelectedCategory] =
    useState('');

  const [department, setDepartment] =
    useState('');

  const [latitude, setLatitude] =
    useState<number | null>(null);

  const [longitude, setLongitude] =
    useState<number | null>(null);

  const [mapRegion, setMapRegion] =
    useState({
      latitude: -22.9068,
      longitude: -43.1729,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });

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

  /*
    Carrega categorias.
  */

  async function loadCategories() {

    try {

      const querySnapshot =
        await getDocs(
          collection(db, 'categories'),
        );

      const categoriesList: Category[] =
        [];

      querySnapshot.forEach((doc) => {

        categoriesList.push({
          id: doc.id,
          name: doc.data().name,
          department:
            doc.data().department,
        });
      });

      setCategories(categoriesList);

    } catch (error) {

      console.log(error);
    }
  }

  /*
    Localização atual.
  */

  async function getCurrentLocation() {

    try {

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (
        permission.status !==
        'granted'
      ) {

        openModal(
          'Permissão negada',
          'Permita acesso à localização.',
          'error',
        );

        return;
      }

      const location =
        await Location.getCurrentPositionAsync(
          {},
        );

      const lat =
        location.coords.latitude;

      const lng =
        location.coords.longitude;

      setLatitude(lat);

      setLongitude(lng);

      setMapRegion({
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      /*
        Busca endereço automático.
      */

      const reverseGeocode =
        await Location.reverseGeocodeAsync({
          latitude: lat,
          longitude: lng,
        });

      if (reverseGeocode.length > 0) {

        const place =
          reverseGeocode[0];

        setCep(
          place.postalCode || '',
        );

        setStateAddress(
          place.region || '',
        );

        setCity(
          place.city ||
          place.subregion ||
          '',
        );

        setDistrict(
          place.district || '',
        );

        setStreet(
          place.street || '',
        );

        setNumber(
          place.streetNumber || '',
        );
      }

    } catch (error) {

      console.log(error);

      openModal(
        'Erro',
        'Não foi possível obter localização.',
        'error',
      );
    }
  }

  /*
    Seleciona local no mapa.
  */

  async function handleMapPress(
    event: MapPressEvent,
  ) {

    const lat =
      event.nativeEvent.coordinate.latitude;

    const lng =
      event.nativeEvent.coordinate.longitude;

    setLatitude(lat);

    setLongitude(lng);

    const reverseGeocode =
      await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

    if (reverseGeocode.length > 0) {

      const place =
        reverseGeocode[0];

      setCep(
        place.postalCode || '',
      );

      setStateAddress(
        place.region || '',
      );

      setCity(
        place.city ||
        place.subregion ||
        '',
      );

      setDistrict(
        place.district || '',
      );

      setStreet(
        place.street || '',
      );

      setNumber(
        place.streetNumber || '',
      );
    }
  }

  /*
    Seleciona imagem.
  */

  async function pickImage() {

    try {

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {

        openModal(
          'Permissão necessária',
          'Permita acesso à galeria.',
          'error',
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes:
            ImagePicker.MediaTypeOptions.Images,

          quality: 1,

          allowsEditing: true,
        });

      if (!result.canceled) {

        setImageUri(
          result.assets[0].uri,
        );
      }

    } catch (error) {

      console.log(error);

      openModal(
        'Erro',
        'Não foi possível selecionar imagem.',
        'error',
      );
    }
  }

  /*
    Protocolo.
  */

  function generateProtocol() {

    const year =
      new Date().getFullYear();

    const random =
      Math.floor(
        100000 + Math.random() * 900000,
      );

    return `GF-${year}-${random}`;
  }

  /*
    Cria solicitação.
  */

  async function handleCreateDemand() {

    console.log('BOTAO CLICADO');

    if (!title.trim()) {

      openModal(
        'Título obrigatório',
        'Digite o título da solicitação.',
        'error',
      );

      return;
    }

    if (!selectedCategory) {

      openModal(
        'Categoria obrigatória',
        'Selecione uma categoria.',
        'error',
      );

      return;
    }

    if (!description.trim()) {

      openModal(
        'Descrição obrigatória',
        'Descreva o problema.',
        'error',
      );

      return;
    }

    if (
      !street.trim() ||
      !district.trim() ||
      !city.trim()
    ) {

      openModal(
        'Endereço obrigatório',
        'Preencha os dados do endereço.',
        'error',
      );

      return;
    }

    if (
      latitude === null ||
      longitude === null
    ) {

      openModal(
        'Localização obrigatória',
        'Selecione o local no mapa.',
        'error',
      );

      return;
    }

    try {

      setLoading(true);

      let imageUrl = '';

      /*
        Upload imagem.
      */

      if (imageUri) {

        const response =
          await fetch(imageUri);

        const blob =
          await response.blob();

        const fileName =
          `demands/${Date.now()}.jpg`;

        const storageRef =
          ref(storage, fileName);

        await uploadBytes(
          storageRef,
          blob,
        );

        imageUrl =
          await getDownloadURL(
            storageRef,
          );
      }

      const protocol =
        generateProtocol();

      /*
        Firestore.
      */

        console.log('ANTES DO ADDDOC');

      await addDoc(
        collection(db, 'demands'),
        {
          protocol,

          userId:
            auth.currentUser?.uid,

          title,

          category:
            selectedCategory,

          department,

          description,

          imageUrl,

          status: 'Aberto',

          priority:
            'Pendente IA',

          location: {
            latitude,
            longitude,
          },

          address: {
            cep,
            state:
              stateAddress,
            city,
            district,
            street,
            number,
            complement,
          },

          createdAt:
            new Date().toISOString(),
        },
      );

console.log('DEPOIS DO ADDDOC');

      openModal(
        'Solicitação criada',
        `Protocolo: ${protocol}`,
        'success',
      );

      setTimeout(() => {

        setModalVisible(false);

        navigation.goBack();

      }, 1500);

      setTitle('');

      setDescription('');

      setSelectedCategory('');

      setDepartment('');

      setCep('');

      setStateAddress('');

      setCity('');

      setDistrict('');

      setStreet('');

      setNumber('');

      setComplement('');

      setImageUri(null);

      setLatitude(null);

      setLongitude(null);

    } catch (error) {

      console.log(error);

      openModal(
        'Erro',
        'Não foi possível criar a solicitação.',
        'error',
      );

    } finally {

      setLoading(false);
    }
  }

  useEffect(() => {

    loadCategories();

  }, []);

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={
          false
        }
      >

        <Text style={styles.title}>
          Nova Solicitação
        </Text>

        <Text style={styles.subtitle}>
          Informe os detalhes do problema
        </Text>

        <TextInput
          placeholder="Título do problema"
          placeholderTextColor="#777"
          style={styles.input}
          value={title}
          onChangeText={setTitle}
        />

        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={
              selectedCategory
            }
            dropdownIconColor="#FFF"
            style={styles.picker}
            onValueChange={(
              itemValue,
            ) => {

              setSelectedCategory(
                itemValue,
              );

              const category =
                categories.find(
                  (item) =>
                    item.name ===
                    itemValue,
                );

              if (category) {

                setDepartment(
                  category.department,
                );
              }
            }}
          >
            <Picker.Item
              label="Selecione uma categoria"
              value=""
            />

            {categories.map(
              (category) => (
                <Picker.Item
                  key={category.id}
                  label={category.name}
                  value={category.name}
                />
              ),
            )}
          </Picker>
        </View>

        {department ? (
          <View style={styles.departmentBox}>
            <Ionicons
              name="business"
              size={20}
              color="#FFF"
            />

            <Text
              style={
                styles.departmentText
              }
            >
              {department}
            </Text>
          </View>
        ) : null}

        <TextInput
          placeholder="Descreva o problema"
          placeholderTextColor="#777"
          multiline
          style={[
            styles.input,
            styles.textArea,
          ]}
          value={description}
          onChangeText={
            setDescription
          }
        />

        <View style={styles.sectionContainer}>

          <View style={styles.sectionHeader}>
            <Ionicons
              name="location"
              size={24}
              color="#FFF"
            />

            <Text style={styles.sectionTitle}>
              Localização da Ocorrência
            </Text>
          </View>

          <MapView
            style={styles.map}
            region={mapRegion}
            onPress={handleMapPress}
          >
            {latitude && longitude ? (
              <Marker
                coordinate={{
                  latitude,
                  longitude,
                }}
              />
            ) : null}
          </MapView>

          <TouchableOpacity
            style={styles.locationButton}
            onPress={
              getCurrentLocation
            }
          >
            <Ionicons
              name="locate"
              size={22}
              color="#FFF"
            />

            <Text
              style={
                styles.locationButtonText
              }
            >
              Usar Minha Localização Atual
            </Text>
          </TouchableOpacity>

          <View style={styles.addressContainer}>

            <Text style={styles.addressTitle}>
              Endereço
            </Text>

            <TextInput
              placeholder="CEP"
              placeholderTextColor="#777"
              style={styles.input}
              value={cep}
              onChangeText={setCep}
            />

            <TextInput
              placeholder="Estado"
              placeholderTextColor="#777"
              style={styles.input}
              value={stateAddress}
              onChangeText={setStateAddress}
            />

            <TextInput
              placeholder="Cidade"
              placeholderTextColor="#777"
              style={styles.input}
              value={city}
              onChangeText={setCity}
            />

            <TextInput
              placeholder="Bairro"
              placeholderTextColor="#777"
              style={styles.input}
              value={district}
              onChangeText={setDistrict}
            />

            <TextInput
              placeholder="Rua"
              placeholderTextColor="#777"
              style={styles.input}
              value={street}
              onChangeText={setStreet}
            />

            <TextInput
              placeholder="Número"
              placeholderTextColor="#777"
              style={styles.input}
              value={number}
              onChangeText={setNumber}
            />

            <TextInput
              placeholder="Complemento"
              placeholderTextColor="#777"
              style={styles.input}
              value={complement}
              onChangeText={setComplement}
            />

          </View>

        </View>

        <TouchableOpacity
          style={styles.imageButton}
          onPress={pickImage}
        >
          <Ionicons
            name="image"
            size={22}
            color="#FFF"
          />

          <Text
            style={styles.imageButtonText}
          >
            Selecionar Imagem
          </Text>
        </TouchableOpacity>

        {imageUri && (
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
          />
        )}

        <TouchableOpacity
          style={[
            styles.button,
            {
              opacity:
                loading ? 0.7 : 1,
            },
          ]}
          onPress={
            handleCreateDemand
          }
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>
              Enviar Solicitação
            </Text>
          )}
        </TouchableOpacity>

      </ScrollView>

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
  container: {
    flex: 1,

    backgroundColor:
      theme.colors.background,

    padding: 24,
  },

  title: {
    color: '#FFF',

    fontSize: 34,

    fontWeight: 'bold',

    marginBottom: 10,

    marginTop: 60,
  },

  subtitle: {
    color:
      theme.colors.textSecondary,

    fontSize: 16,

    marginBottom: 32,
  },

  input: {
    width: '100%',

    backgroundColor:
      theme.colors.card,

    borderRadius: 20,

    padding: 18,

    color: '#FFF',

    marginBottom: 18,

    fontSize: 16,
  },

  pickerContainer: {
    width: '100%',

    backgroundColor:
      theme.colors.card,

    borderRadius: 20,

    marginBottom: 18,

    overflow: 'hidden',
  },

  picker: {
    color: '#FFF',
  },

  departmentBox: {
    width: '100%',

    backgroundColor:
      '#1E293B',

    padding: 16,

    borderRadius: 20,

    marginBottom: 18,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 10,
  },

  departmentText: {
    color: '#FFF',

    fontSize: 15,

    fontWeight: '600',
  },

  textArea: {
    height: 160,

    textAlignVertical: 'top',
  },

  sectionContainer: {
    marginBottom: 24,
  },

  sectionHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 10,

    marginBottom: 16,
  },

  sectionTitle: {
    color: '#FFF',

    fontSize: 20,

    fontWeight: 'bold',
  },

  map: {
    width: '100%',

    height: 260,

    borderRadius: 24,

    marginBottom: 18,
  },

  locationButton: {
    width: '100%',

    backgroundColor: '#DC2626',

    padding: 18,

    borderRadius: 20,

    alignItems: 'center',

    justifyContent: 'center',

    flexDirection: 'row',

    gap: 10,

    marginBottom: 18,
  },

  locationButtonText: {
    color: '#FFF',

    fontSize: 16,

    fontWeight: 'bold',
  },

  addressContainer: {
    marginTop: 10,
  },

  addressTitle: {
    color: '#FFF',

    fontSize: 18,

    fontWeight: 'bold',

    marginBottom: 16,
  },

  imageButton: {
    width: '100%',

    backgroundColor: '#2563EB',

    padding: 18,

    borderRadius: 20,

    alignItems: 'center',

    justifyContent: 'center',

    flexDirection: 'row',

    gap: 10,

    marginBottom: 20,
  },

  imageButtonText: {
    color: '#FFF',

    fontSize: 16,

    fontWeight: 'bold',
  },

  image: {
    width: '100%',

    height: 220,

    borderRadius: 20,

    marginBottom: 20,
  },

  button: {
    width: '100%',

    backgroundColor:
      theme.colors.primary,

    padding: 18,

    borderRadius: 20,

    alignItems: 'center',

    marginTop: 10,
  },

  buttonText: {
    color: '#FFF',

    fontSize: 18,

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