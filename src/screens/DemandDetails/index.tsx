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
} from 'react-native';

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
  deleteDoc,
  doc,
  getDoc,
} from 'firebase/firestore';

import {
  db,
} from '../../services/firebase';

import {
  RootStackParamList,
} from '../../routes';

import { theme } from '../../styles/theme';

type RouteProps =
  RouteProp<
    RootStackParamList,
    'DemandDetails'
  >;

type NavigationProps =
  NativeStackNavigationProp<
    RootStackParamList
  >;

export default function DemandDetailsScreen() {

  const route =
    useRoute<RouteProps>();

  const navigation =
    useNavigation<NavigationProps>();

  const { demandId } =
    route.params;

  const [demand, setDemand] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  /*
    Modal customizado.
  */

  const [modalVisible, setModalVisible] =
    useState(false);

  const [modalTitle, setModalTitle] =
    useState('');

  const [modalMessage, setModalMessage] =
    useState('');

    const [deleted, setDeleted] =
  useState(false);

  async function loadDemand() {

    try {

      const demandRef =
        doc(
          db,
          'demands',
          demandId,
        );

      const snapshot =
        await getDoc(demandRef);

      if (snapshot.exists()) {

        setDemand({
          id: snapshot.id,

          ...snapshot.data(),
        });
      }

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  }

  useEffect(() => {

    loadDemand();

  }, []);

  /*
    Cor status.
  */

  function getStatusColor(
    status: string,
  ) {

    if (
      status
        ?.trim()
        ?.toLowerCase() ===
      'aberto'
    ) {
      return '#EF4444';
    }

    if (
      status
        ?.trim()
        ?.toLowerCase() ===
      'em andamento'
    ) {
      return '#F59E0B';
    }

    if (
      status
        ?.trim()
        ?.toLowerCase() ===
      'resolvido'
    ) {
      return '#22C55E';
    }

    return '#64748B';
  }

  /*
    Excluir.
  */

  async function handleDelete() {

    try {

      await deleteDoc(
        doc(
          db,
          'demands',
          demandId,
        ),
      );

      setModalMessage(
        'A solicitação foi removida com sucesso.',
      );

      setModalTitle(
  'Solicitação excluída',
);

setModalMessage(
  'A solicitação foi removida com sucesso.',
);

setDeleted(true);

setModalVisible(true);

    } catch (error) {

      console.log(error);

      setModalTitle('Erro');

      setModalMessage(
        'Não foi possível excluir.',
      );

      setModalVisible(true);
    }
  }

  if (loading) {

    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          Carregando...
        </Text>
      </View>
    );
  }

  if (!demand) {

    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          Solicitação não encontrada.
        </Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom: 50,
        }}
        showsVerticalScrollIndicator={
          false
        }
      >

        {/* HEADER */}

        <View style={styles.header}>

  <TouchableOpacity
    style={styles.backButton}
    onPress={() =>
      navigation.goBack()
    }
  >
    <Ionicons
      name="arrow-back"
      size={24}
      color="#FFF"
    />
  </TouchableOpacity>

  <Text style={styles.headerTitle}>
    Detalhes da Solicitação
  </Text>

</View>

        {/* STATUS */}

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                getStatusColor(
                  demand.status,
                ),
            },
          ]}
        >
          <Text style={styles.statusText}>
            {demand.status}
          </Text>
        </View>

        {/* TÍTULO */}

        <Text style={styles.title}>
          {demand.title}
        </Text>

        {/* PROTOCOLO */}

        <Text style={styles.protocol}>
          {demand.protocol}
        </Text>

        {/* DATA */}

        <Text style={styles.date}>
          Aberto em{' '}
          {new Date(
            demand.createdAt,
          ).toLocaleDateString(
            'pt-BR',
          )}
        </Text>

        {
  demand.finishedAt
  && (

    <Text style={styles.date}>

      Concluído em{' '}

      {
        new Date(
          demand.finishedAt,
        ).toLocaleDateString(
          'pt-BR',
        )
      }

    </Text>

  )
}

        {/* IMAGEM */}

    {
  demand.imageUrl
  && (

    <>

      <Text
        style={styles.cardTitle}
      >
        Foto enviada pelo cidadão
      </Text>

      <Image
        source={{
          uri: demand.imageUrl,
        }}
        style={styles.image}
      />

    </>

  )
}

        {
  demand.completionImage
  && (

    <>

      <Text
        style={styles.cardTitle}
      >
        Foto da conclusão
      </Text>

      <Image
        source={{
          uri:
            demand.completionImage,
        }}
        style={styles.image}
      />

    </>

  )
}

        {/* CATEGORIA */}

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Categoria
          </Text>

          <Text style={styles.cardText}>
            {demand.category}
          </Text>

        </View>

        {/* DEPARTAMENTO */}

<View style={styles.card}>

  <Text style={styles.cardTitle}>
    Departamento Responsável
  </Text>

  <Text style={styles.cardText}>
    {demand.department}
  </Text>

</View>

        {/* DESCRIÇÃO */}

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Descrição
          </Text>

          <Text style={styles.cardText}>
            {demand.description}
          </Text>

        </View>

        {/* OBSERVAÇÕES DA PREFEITURA */}

{
  demand.workerObservation
  && (

    <View
      style={styles.card}
    >

      <Text
        style={styles.cardTitle}
      >
        Observações da Prefeitura
      </Text>

      <Text
        style={styles.cardText}
      >
        {demand.workerObservation}
      </Text>

    </View>

  )
}

<View style={styles.card}>

  <Text style={styles.cardTitle}>
    Prioridade
  </Text>

  <Text style={styles.cardText}>
    {demand.priority || 'Não definida'}
  </Text>

</View>

        {/* ENDEREÇO */}

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Endereço
          </Text>

          <Text style={styles.cardText}>
  {demand.address?.street},
  {' '}
  {demand.address?.number}
</Text>

<Text style={styles.cardText}>
  {demand.address?.district}
</Text>

<Text style={styles.cardText}>
  {demand.address?.city}
</Text>

        </View>

        {
demand.status !== 'Aberto' && (

<View style={styles.card}>

<Text style={styles.cardTitle}>
Solicitação em atendimento
</Text>

<Text style={styles.cardText}>

Esta solicitação já está sendo analisada pela prefeitura.

Por isso não é mais possível editar ou excluir seus dados.

Você ainda poderá acompanhar todas as atualizações realizadas pela equipe.

</Text>

</View>

)
}

        {/* BOTÃO EDITAR */}

<TouchableOpacity
  style={styles.editButton}
  activeOpacity={0.8}
  onPress={() =>
    navigation.navigate(
      'EditDemand',
      {
        demandId,
      },
    )
  }
>

  <Ionicons
    name="create"
    size={22}
    color="#FFF"
  />

  <Text style={styles.buttonText}>
    Editar Solicitação
  </Text>

</TouchableOpacity>

        {/* BOTÃO EXCLUIR */}

  
  <TouchableOpacity
  style={styles.deleteButton}
  onPress={handleDelete}
  activeOpacity={0.8}
>

  <Ionicons
    name="trash"
    size={22}
    color="#FFF"
  />

  <Text style={styles.buttonText}>
    Excluir Solicitação
  </Text>

</TouchableOpacity>



      </ScrollView>

      {/* MODAL */}

      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
      >

        <View style={styles.modalOverlay}>

          <View style={styles.modalContainer}>

            <Ionicons
              name="checkmark-circle"
              size={72}
              color="#22C55E"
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
              onPress={() => {

  setModalVisible(false);

  if (deleted) {

    navigation.goBack();

  }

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

  loadingContainer: {
    flex: 1,

    backgroundColor:
      theme.colors.background,

    justifyContent: 'center',

    alignItems: 'center',
  },

  loadingText: {
    color: '#FFF',

    fontSize: 18,
  },

  header: {
    flexDirection: 'row',

    alignItems: 'center',

    marginTop: 60,

    marginBottom: 30,
  },

  backButton: {
    marginRight: 18,
  },

  headerTitle: {
    color: '#FFF',

    fontSize: 28,

    fontWeight: 'bold',
  },

  statusBadge: {
    alignSelf: 'flex-start',

    paddingHorizontal: 16,

    paddingVertical: 8,

    borderRadius: 999,

    marginBottom: 20,
  },

  statusText: {
    color: '#FFF',

    fontWeight: 'bold',

    fontSize: 14,
  },

  title: {
    color: '#FFF',

    fontSize: 32,

    fontWeight: 'bold',
  },

  protocol: {
    color:
      theme.colors.textSecondary,

    marginTop: 10,

    fontSize: 16,
  },

  date: {
    color:
      theme.colors.textSecondary,

    marginTop: 8,

    marginBottom: 24,

    fontSize: 15,
  },

  image: {
    width: '100%',

    height: 240,

    borderRadius: 26,

    marginBottom: 24,
  },

  card: {
    backgroundColor:
      theme.colors.card,

    borderRadius: 24,

    padding: 22,

    marginBottom: 18,
  },

  cardTitle: {
    color: '#FFF',

    fontSize: 20,

    fontWeight: 'bold',

    marginBottom: 14,
  },

  cardText: {
    color: '#CBD5E1',

    fontSize: 16,

    lineHeight: 26,
  },

  editButton: {
    width: '100%',

    backgroundColor: '#2563EB',

    padding: 18,

    borderRadius: 22,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    gap: 10,

    marginTop: 12,
  },

  deleteButton: {
    width: '100%',

    backgroundColor: '#DC2626',

    padding: 18,

    borderRadius: 22,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    gap: 10,

    marginTop: 18,
  },

  buttonText: {
    color: '#FFF',

    fontSize: 16,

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