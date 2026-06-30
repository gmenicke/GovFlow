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
  Image,
  Modal,
  TextInput,
} from 'react-native';

import MapView, {
  Marker,
  MapPressEvent,
} from 'react-native-maps';

import * as Location from 'expo-location';

import {
  Picker,
} from '@react-native-picker/picker';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  deleteDoc,
  updateDoc,
  getDocs,
} from 'firebase/firestore';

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
} from '../../services/firebase';

import { theme } from '../../styles/theme';

type NavigationProps =
  NativeStackNavigationProp<
    RootStackParamList,
    'Home'
  >;

export default function HomeScreen() {

  const navigation =
    useNavigation<NavigationProps>();

  const [demands, setDemands] =
    useState<any[]>([]);

  const [userName, setUserName] =
    useState('');

  const [photoUrl, setPhotoUrl] =
    useState('');

  /*
    Modal excluir
  */

  const [modalVisible, setModalVisible] =
    useState(false);

  const [selectedDemandId, setSelectedDemandId] =
    useState('');

  /*
    Modal editar
  */

  const [editModalVisible, setEditModalVisible] =
    useState(false);

  const [editTitle, setEditTitle] =
    useState('');

  const [editCategory, setEditCategory] =
    useState('');

  const [editDescription, setEditDescription] =
    useState('');

    const [editCep, setEditCep] =
  useState('');

const [editState, setEditState] =
  useState('');

const [editCity, setEditCity] =
  useState('');

const [editDistrict, setEditDistrict] =
  useState('');

const [editStreet, setEditStreet] =
  useState('');

const [editNumber, setEditNumber] =
  useState('');

const [editComplement, setEditComplement] =
  useState('');

  const [editLatitude, setEditLatitude] =
  useState<number | null>(null);

const [editLongitude, setEditLongitude] =
  useState<number | null>(null);

const [editRegion, setEditRegion] =
  useState({
    latitude: -22.9068,
    longitude: -43.1729,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  const [editDemandId, setEditDemandId] =
    useState('');

  const [categories, setCategories] =
    useState<any[]>([]);

  async function loadCategories() {

    try {

      const snapshot =
        await getDocs(
          collection(
            db,
            'categories',
          ),
        );

      const data =
        snapshot.docs.map(
          doc => ({
            id: doc.id,
            ...doc.data(),
          }),
        );

      setCategories(data);

    } catch (error) {

      console.log(error);
    }
  }

  useEffect(() => {

    loadCategories();

    const userId =
      auth.currentUser?.uid;

    /*
      Escuta dados do usuário
      em tempo real.
    */

    let unsubscribeUser:
      (() => void) | undefined;

    if (userId) {

      unsubscribeUser =
        onSnapshot(
          doc(
            db,
            'users',
            userId,
          ),
          snapshot => {

            if (
              snapshot.exists()
            ) {

              const data =
                snapshot.data();

              setUserName(
                data.name || '',
              );

              setPhotoUrl(
                data.photoUrl ||
                  '',
              );
            }
          },
        );
    }

    /*
      Escuta demandas realtime.
    */

    const q = query(
      collection(db, 'demands'),

      where(
        'userId',
        '==',
        userId,
      ),
    );

    const unsubscribeDemands =
      onSnapshot(
        q,
        snapshot => {

          const data =
            snapshot.docs.map(
              doc => ({
                id: doc.id,

                ...doc.data(),
              }),
            );

          /*
            Mais recentes primeiro.
          */

          const sortedData =
            data.sort(
              (
                a: any,
                b: any,
              ) =>
                new Date(
                  b.createdAt,
                ).getTime() -
                new Date(
                  a.createdAt,
                ).getTime(),
            );

          setDemands(
            sortedData,
          );
        },
      );

    return () => {

      if (unsubscribeUser) {
        unsubscribeUser();
      }

      unsubscribeDemands();
    };

  }, []);

  /*
    Saudação dinâmica.
  */

  function getGreeting() {

    const hour =
      new Date().getHours();

    if (hour < 12) {
      return 'Bom dia ☀️';
    }

    if (hour < 18) {
      return 'Boa tarde 🌤️';
    }

    return 'Boa noite 🌙';
  }

  /*
    Cor do status.
  */

  function getStatusColor(
    status: string,
  ) {

    if (status === 'Aberto') {
      return '#EF4444';
    }

    if (
      status ===
      'Em andamento'
    ) {
      return '#F59E0B';
    }

    if (
      status ===
      'Resolvido'
    ) {
      return '#22C55E';
    }

    return '#64748B';
  }

  /*
    Pode editar por 15 minutos.
  */

  function canEditDemand(
    createdAt: string,
  ) {

    const createdDate =
      new Date(createdAt);

    const now =
      new Date();

    const diffMinutes =
      (
        now.getTime() -
        createdDate.getTime()
      ) /
      1000 /
      60;

    return diffMinutes <= 15;
  }

  /*
    Excluir solicitação.
  */

  async function handleDeleteDemand() {

    try {

      await deleteDoc(
        doc(
          db,
          'demands',
          selectedDemandId,
        ),
      );

      setModalVisible(false);

    } catch (error) {

      console.log(error);
    }
  }

  async function handleEditMapPress(
  event: MapPressEvent,
) {

  const lat =
    event.nativeEvent.coordinate.latitude;

  const lng =
    event.nativeEvent.coordinate.longitude;

  setEditLatitude(lat);

  setEditLongitude(lng);

  setEditRegion({
    latitude: lat,
    longitude: lng,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  try {

    const reverseGeocode =
      await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

    if (
      reverseGeocode.length > 0
    ) {

      const place =
        reverseGeocode[0];

      setEditCep(
        place.postalCode || '',
      );

      setEditState(
        place.region || '',
      );

      setEditCity(
        place.city ||
        place.subregion ||
        '',
      );

      setEditDistrict(
        place.district || '',
      );

      setEditStreet(
        place.street || '',
      );

      setEditNumber(
        place.streetNumber || '',
      );
    }

  } catch (error) {

    console.log(error);
  }
}

  /*
    Editar solicitação.
  */

  async function handleEditDemand() {

    try {

await updateDoc(
  doc(
    db,
    'demands',
    editDemandId,
  ),
  {
    title: editTitle,

    category:
      editCategory,

    description:
      editDescription,

    address: {
      cep: editCep,

      state:
        editState,

      city:
        editCity,

      district:
        editDistrict,

      street:
        editStreet,

      number:
        editNumber,

      complement:
        editComplement,
    },

    location: {
      latitude:
        editLatitude,

      longitude:
        editLongitude,
    },
  },
);

setEditModalVisible(false);

    } catch (error) {

      console.log(error);
    }
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={
          false
        }
      >

        {/* HEADER */}

        <View style={styles.header}>

          <View style={styles.userInfo}>

            <Text style={styles.greeting}>
              {getGreeting()}
            </Text>

            <Text
              style={styles.name}
              numberOfLines={2}
            >
              {userName || 'Usuário'}
            </Text>

            <Text style={styles.subtitle}>
              Acompanhe suas solicitações públicas.
            </Text>

          </View>

          <TouchableOpacity
            style={styles.profileButton}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate(
                'Profile',
              )
            }
          >

            {
              photoUrl ? (

                <Image
                  source={{
                    uri: photoUrl,
                  }}
                  style={styles.avatar}
                />

              ) : (

                <View
                  style={
                    styles.profileIcon
                  }
                >
                  <Ionicons
                    name="person"
                    size={28}
                    color="#FFF"
                  />
                </View>

              )
            }

          </TouchableOpacity>

        </View>

        {/* BOTÃO PRINCIPAL */}

        <TouchableOpacity
          style={styles.createButton}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate(
              'CreateDemand',
            )
          }
        >
          <Ionicons
            name="add-circle"
            size={26}
            color="#FFF"
          />

          <Text style={styles.createButtonText}>
            Nova solicitação
          </Text>

        </TouchableOpacity>

        {/* TÍTULO */}

        <Text style={styles.sectionTitle}>
          Suas solicitações
        </Text>

        {
          demands.length === 0 ? (

            <View
              style={
                styles.emptyContainer
              }
            >

              <Ionicons
                name="document-text-outline"
                size={74}
                color="#64748B"
              />

              <Text
                style={
                  styles.emptyTitle
                }
              >
                Nenhuma solicitação
              </Text>

              <Text
                style={
                  styles.emptyText
                }
              >
                Você ainda não criou
                nenhuma solicitação.
              </Text>

            </View>

          ) : (

            demands.map(
              (
                item,
                index,
              ) => (

                <View
                  key={item.id}
                  style={
                    styles.demandCard
                  }
                >

                  <View
                    style={
                      styles.demandHeader
                    }
                  >

                    <Text
                      style={
                        styles.demandTitle
                      }
                    >
                      {item.title}
                    </Text>

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            getStatusColor(
                              item.status,
                            ),
                        },
                      ]}
                    >

                      <Text
                        style={
                          styles.statusText
                        }
                      >
                        {item.status}
                      </Text>

                    </View>

                  </View>

                  <Text
                    style={
                      styles.protocol
                    }
                  >
                    Protocolo #
                    {index + 1001}
                  </Text>

                  <Text
                    style={
                      styles.category
                    }
                  >
                    {item.category}
                  </Text>

                  <Text
                    style={styles.date}
                  >
                    {new Date(
                      item.createdAt,
                    ).toLocaleString(
                      'pt-BR',
                    )}
                  </Text>

                  {/* BOTÕES */}

                  <View
                    style={
                      styles.actionsContainer
                    }
                  >

                    {
                      canEditDemand(
                        item.createdAt,
                      ) ? (

                        <TouchableOpacity
                          style={
                            styles.editButton
                          }
                          onPress={() => {

                            setEditDemandId(
                              item.id,
                            );

                            setEditTitle(
                              item.title,
                            );

                            setEditCategory(
                              item.category,
                            );

                            setEditDescription(
                              item.description,
                            );

                            setEditCep(
  item.address?.cep || '',
);

setEditState(
  item.address?.state || '',
);

setEditCity(
  item.address?.city || '',
);

setEditDistrict(
  item.address?.district || '',
);

setEditStreet(
  item.address?.street || '',
);

setEditNumber(
  item.address?.number || '',
);

setEditComplement(
  item.address?.complement || '',
);

setEditLatitude(
  item.location?.latitude ||
  -22.9068,
);

setEditLongitude(
  item.location?.longitude ||
  -43.1729,
);

setEditRegion({
  latitude:
    item.location?.latitude ||
    -22.9068,

  longitude:
    item.location?.longitude ||
    -43.1729,

  latitudeDelta: 0.01,

  longitudeDelta: 0.01,
});

setEditLatitude(
  item.location?.latitude ||
  -22.9068,
);

setEditLongitude(
  item.location?.longitude ||
  -43.1729,
);

setEditRegion({
  latitude:
    item.location?.latitude ||
    -22.9068,

  longitude:
    item.location?.longitude ||
    -43.1729,

  latitudeDelta: 0.01,

  longitudeDelta: 0.01,
});



                            setEditModalVisible(
                              true,
                            );
                          }}
                        >

                          <Ionicons
                            name="create"
                            size={18}
                            color="#FFF"
                          />

                          <Text
                            style={
                              styles.actionText
                            }
                          >
                            Editar
                          </Text>

                        </TouchableOpacity>

                      ) : (

                        <View
                          style={
                            styles.disabledButton
                          }
                        >

                          <Ionicons
                            name="time"
                            size={18}
                            color="#CBD5E1"
                          />

                          <Text
                            style={
                              styles.disabledText
                            }
                          >
                            Edição expirada
                          </Text>

                        </View>

                      )
                    }

                    {
                      item.status ===
                      'Aberto' && (

                        <TouchableOpacity
                          style={
                            styles.deleteButton
                          }
                          onPress={() => {

                            setSelectedDemandId(
                              item.id,
                            );

                            setModalVisible(
                              true,
                            );
                          }}
                        >

                          <Ionicons
                            name="trash"
                            size={18}
                            color="#FFF"
                          />

                          <Text
                            style={
                              styles.actionText
                            }
                          >
                            Excluir
                          </Text>

                        </TouchableOpacity>

                      )
                    }

                  </View>

                </View>

              ),
            )

          )
        }

      </ScrollView>

      {/* MODAL EXCLUIR */}

      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
      >

        <View style={styles.modalOverlay}>

          <ScrollView
  style={{
    width: '100%',
    maxHeight: '85%',
  }}
  contentContainerStyle={{
    padding: 28,
  }}
>

            <Ionicons
              name="warning"
              size={70}
              color="#EF4444"
            />

            <Text style={styles.modalTitle}>
              Excluir solicitação?
            </Text>

            <Text style={styles.modalText}>
              Essa ação não poderá
              ser desfeita.
            </Text>

            <View
              style={
                styles.modalButtons
              }
            >

              <TouchableOpacity
                style={
                  styles.cancelButton
                }
                onPress={() =>
                  setModalVisible(
                    false,
                  )
                }
              >

                <Text
                  style={
                    styles.modalButtonText
                  }
                >
                  Cancelar
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={
                  styles.confirmButton
                }
                onPress={
                  handleDeleteDemand
                }
              >

                <Text
                  style={
                    styles.modalButtonText
                  }
                >
                  Excluir
                </Text>

              </TouchableOpacity>

            

          </View>
</ScrollView>
        </View>

      </Modal>

      {/* MODAL EDITAR */}

      <Modal
        transparent
        visible={editModalVisible}
        animationType="fade"
      >

        <View style={styles.modalOverlay}>

          <View style={styles.modalContainer}>

            <Ionicons
              name="create"
              size={70}
              color="#2563EB"
            />

            <Text style={styles.modalTitle}>
              Editar solicitação
            </Text>

            <TextInput
              placeholder="Título"
              placeholderTextColor="#777"
              value={editTitle}
              onChangeText={setEditTitle}
              style={styles.input}
            />

            <View style={styles.pickerContainer}>

              <Picker
                selectedValue={
                  editCategory
                }
                dropdownIconColor="#FFF"
                style={styles.picker}
                onValueChange={(
                  itemValue,
                ) =>
                  setEditCategory(
                    itemValue,
                  )
                }
              >

                {
                  categories.map(
                    category => (
                      <Picker.Item
                        key={category.id}
                        label={category.name}
                        value={category.name}
                      />
                    ),
                  )
                }

              </Picker>

            </View>

            <TextInput
              placeholder="Descrição"
              placeholderTextColor="#777"
              value={editDescription}
              onChangeText={
                setEditDescription
              }
              style={[
                styles.input,
                {
                  height: 120,
                  textAlignVertical:
                    'top',
                },
              ]}
              multiline
            />
            <MapView
  style={{
    width: '100%',
    height: 250,
    borderRadius: 20,
    marginTop: 20,
    marginBottom: 20,
  }}
  region={editRegion}
  onPress={handleEditMapPress}
>

  {
    editLatitude !== null &&
    editLongitude !== null && (

      <Marker
        coordinate={{
          latitude:
            editLatitude,

          longitude:
            editLongitude,
        }}
      />

    )
  }

</MapView>

<TextInput
  placeholder="Número"
  placeholderTextColor="#777"
  value={editNumber}
  onChangeText={setEditNumber}
  style={styles.input}
/>

<TextInput
  placeholder="Complemento"
  placeholderTextColor="#777"
  value={editComplement}
  onChangeText={setEditComplement}
  style={styles.input}
/>

            <View
              style={styles.modalButtons}
            >

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() =>
                  setEditModalVisible(
                    false,
                  )
                }
              >

                <Text
                  style={
                    styles.modalButtonText
                  }
                >
                  Cancelar
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={
                  handleEditDemand
                }
              >

                <Text
                  style={
                    styles.modalButtonText
                  }
                >
                  Salvar
                </Text>

              </TouchableOpacity>

            </View>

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

    paddingHorizontal: 24,
  },

  header: {
    marginTop: 70,

    flexDirection: 'row',

    justifyContent:
      'space-between',

    alignItems: 'flex-start',
  },

  userInfo: {
    flex: 1,

    paddingRight: 16,
  },

  greeting: {
    color:
      theme.colors.textSecondary,

    fontSize: 16,
  },

  name: {
    color: '#FFF',

    fontSize: 34,

    fontWeight: 'bold',

    marginTop: 4,

    flexShrink: 1,

    lineHeight: 40,
  },

  subtitle: {
    color:
      theme.colors.textSecondary,

    fontSize: 15,

    marginTop: 8,

    lineHeight: 22,
  },

  profileButton: {
    marginLeft: 10,
  },

  profileIcon: {
    width: 60,

    height: 60,

    borderRadius: 20,

    backgroundColor:
      theme.colors.card,

    justifyContent: 'center',

    alignItems: 'center',
  },

  avatar: {
    width: 60,

    height: 60,

    borderRadius: 20,
  },

  createButton: {
    width: '100%',

    backgroundColor:
      theme.colors.primary,

    borderRadius: 24,

    padding: 22,

    marginTop: 34,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',
  },

  createButtonText: {
    color: '#FFF',

    fontSize: 18,

    fontWeight: 'bold',

    marginLeft: 10,
  },

  sectionTitle: {
    color: '#FFF',

    fontSize: 24,

    fontWeight: 'bold',

    marginTop: 34,

    marginBottom: 18,
  },

  emptyContainer: {
    backgroundColor:
      theme.colors.card,

    borderRadius: 28,

    padding: 34,

    alignItems: 'center',
  },

  emptyTitle: {
    color: '#FFF',

    fontSize: 22,

    fontWeight: 'bold',

    marginTop: 18,
  },

  emptyText: {
    color:
      theme.colors.textSecondary,

    textAlign: 'center',

    marginTop: 12,

    lineHeight: 24,

    fontSize: 15,
  },

  demandCard: {
    backgroundColor:
      theme.colors.card,

    borderRadius: 26,

    padding: 22,

    marginBottom: 18,
  },

  demandHeader: {
    flexDirection: 'row',

    justifyContent:
      'space-between',

    alignItems: 'center',
  },

  demandTitle: {
    color: '#FFF',

    fontSize: 20,

    fontWeight: 'bold',

    flex: 1,

    marginRight: 10,
  },

  statusBadge: {
    paddingHorizontal: 14,

    paddingVertical: 8,

    borderRadius: 999,
  },

  statusText: {
    color: '#FFF',

    fontSize: 13,

    fontWeight: 'bold',
  },

  protocol: {
    color:
      theme.colors.textSecondary,

    marginTop: 16,

    fontSize: 15,
  },

  category: {
    color: '#FFF',

    marginTop: 10,

    fontSize: 16,
  },

  date: {
    color:
      theme.colors.textSecondary,

    marginTop: 14,

    fontSize: 14,
  },

  actionsContainer: {
    flexDirection: 'row',

    marginTop: 18,

    gap: 12,
  },

  editButton: {
    flex: 1,

    backgroundColor: '#2563EB',

    borderRadius: 16,

    padding: 14,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    gap: 8,
  },

  deleteButton: {
    flex: 1,

    backgroundColor: '#DC2626',

    borderRadius: 16,

    padding: 14,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    gap: 8,
  },

  disabledButton: {
    flex: 1,

    backgroundColor: '#334155',

    borderRadius: 16,

    padding: 14,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    gap: 8,
  },

  actionText: {
    color: '#FFF',

    fontWeight: 'bold',
  },

  disabledText: {
    color: '#CBD5E1',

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

  modalText: {
    color: '#CBD5E1',

    fontSize: 16,

    textAlign: 'center',

    marginTop: 14,

    lineHeight: 24,
  },

  modalButtons: {
    flexDirection: 'row',

    gap: 12,

    marginTop: 24,
  },

  cancelButton: {
    flex: 1,

    backgroundColor: '#334155',

    padding: 16,

    borderRadius: 16,

    alignItems: 'center',
  },

  confirmButton: {
    flex: 1,

    backgroundColor: '#DC2626',

    padding: 16,

    borderRadius: 16,

    alignItems: 'center',
  },

  modalButtonText: {
    color: '#FFF',

    fontWeight: 'bold',
  },

  input: {
    width: '100%',

    backgroundColor:
      '#0F172A',

    borderRadius: 16,

    padding: 16,

    color: '#FFF',

    marginTop: 18,

    fontSize: 16,
  },

  pickerContainer: {
    width: '100%',

    backgroundColor:
      '#0F172A',

    borderRadius: 16,

    marginTop: 18,

    overflow: 'hidden',
  },

  picker: {
    color: '#FFF',
  },

});