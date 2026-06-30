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
} from 'react-native';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  getDoc,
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

import {
  theme,
} from '../../styles/theme';

type NavigationProps =
  NativeStackNavigationProp<
    RootStackParamList
  >;

export default function DashboardPrefeituraScreen() {

  const navigation =
    useNavigation<NavigationProps>();

  const [abertas, setAbertas] =
    useState(0);

  const [andamento, setAndamento] =
    useState(0);

  const [resolvidas, setResolvidas] =
    useState(0);

    const [department,
  setDepartment] =
  useState('');

  const [ultimasDemandas,
    setUltimasDemandas] =
    useState<any[]>([]);

useEffect(() => {

  let unsubscribe: any;

  async function loadDemands() {

    const uid =
      auth.currentUser?.uid;

    if (!uid) return;

    const userDoc =
      await getDoc(
        doc(
          db,
          'users',
          uid,
        ),
      );

    if (!userDoc.exists()) {
      return;
    }

    const userDepartment =
      userDoc.data().department;

    setDepartment(
      userDepartment,
    );

    const q =
      query(
        collection(
          db,
          'demands',
        ),
        where(
          'department',
          '==',
          userDepartment,
        ),
      );

    unsubscribe =
      onSnapshot(
        q,
        snapshot => {

          console.log(
            'DEMANDAS:',
            snapshot.docs.length,
          );

          let abertasCount = 0;

          let andamentoCount = 0;

          let resolvidasCount = 0;

          const demandas =
            snapshot.docs.map(
              doc => ({
                id: doc.id,
                ...doc.data(),
              }),
            );

          demandas.forEach(
            (item: any) => {

              if (
                item.status ===
                'Aberto'
              ) abertasCount++;

              if (
                item.status ===
                'Em andamento'
              ) andamentoCount++;

              if (
                item.status ===
                'Resolvido'
              ) resolvidasCount++;

            },
          );

          const sorted =
            demandas.sort(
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

          setUltimasDemandas(
            sorted,
          );

          setAbertas(
            abertasCount,
          );

          setAndamento(
            andamentoCount,
          );

          setResolvidas(
            resolvidasCount,
          );

        },
      );
  }

  loadDemands();

  return () => {

    if (unsubscribe) {
      unsubscribe();
    }

  };

}, []);

  return (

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
  {department || 'Departamento'}
</Text>

     <Text style={styles.subtitle}>
  Demandas do seu setor
</Text>

<Text
  style={{
    color: '#22C55E',
    marginBottom: 20,
    fontWeight: 'bold',
  }}
>
  Departamento: {department}
</Text>

      <View style={styles.cardsGrid}>

        <View style={styles.card}>
          <Ionicons
            name="alert-circle"
            size={30}
            color="#EF4444"
          />

          <Text style={styles.number}>
            {abertas}
          </Text>

          <Text style={styles.label}>
            Abertas
          </Text>
        </View>

        <View style={styles.card}>
          <Ionicons
            name="construct"
            size={30}
            color="#F59E0B"
          />

          <Text style={styles.number}>
            {andamento}
          </Text>

          <Text style={styles.label}>
            Em andamento
          </Text>
        </View>

        <View style={styles.card}>
          <Ionicons
            name="checkmark-circle"
            size={30}
            color="#22C55E"
          />

          <Text style={styles.number}>
            {resolvidas}
          </Text>

          <Text style={styles.label}>
            Resolvidas
          </Text>
        </View>

      </View>

      <Text style={styles.sectionTitle}>
        Últimas demandas
      </Text>

      {
        ultimasDemandas.map(
          (item: any) => (

           <TouchableOpacity
  key={item.id}
  style={styles.demandCard}
  onPress={() =>
    navigation.navigate(
      'DemandDetails',
      {
        demandId: item.id,
      },
    )
  }
>

              <Text
                style={
                  styles.demandTitle
                }
              >
                {item.title}
              </Text>

              <Text
                style={
                  styles.category
                }
              >
                {item.category}
              </Text>

              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      item.status ===
                      'Aberto'
                        ? '#EF4444'
                        : item.status ===
                          'Em andamento'
                        ? '#F59E0B'
                        : '#22C55E',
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

            </TouchableOpacity>

          ),
        )
      }

    </ScrollView>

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

    marginTop: 60,
  },

  subtitle: {
    color:
      theme.colors.textSecondary,

    marginTop: 8,

    marginBottom: 30,
  },

  cardsGrid: {
    gap: 16,
  },

  card: {
    backgroundColor:
      theme.colors.card,

    borderRadius: 24,

    padding: 24,

    alignItems: 'center',
  },

  number: {
    color: '#FFF',

    fontSize: 36,

    fontWeight: 'bold',

    marginTop: 10,
  },

  label: {
    color:
      theme.colors.textSecondary,

    marginTop: 6,
  },

  sectionTitle: {
    color: '#FFF',

    fontSize: 24,

    fontWeight: 'bold',

    marginTop: 30,

    marginBottom: 18,
  },

  demandCard: {
    backgroundColor:
      theme.colors.card,

    borderRadius: 20,

    padding: 20,

    marginBottom: 14,
  },

  demandTitle: {
    color: '#FFF',

    fontSize: 18,

    fontWeight: 'bold',
  },

  category: {
    color:
      theme.colors.textSecondary,

    marginTop: 8,
  },

  statusBadge: {
    alignSelf: 'flex-start',

    paddingHorizontal: 14,

    paddingVertical: 8,

    borderRadius: 999,

    marginTop: 14,
  },

  statusText: {
    color: '#FFF',

    fontWeight: 'bold',
  },

});