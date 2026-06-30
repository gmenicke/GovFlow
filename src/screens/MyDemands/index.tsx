import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

import {
  useNavigation,
} from '@react-navigation/native';

import {
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore';

import {
  auth,
  db,
} from '../../services/firebase';

import {
  Ionicons,
} from '@expo/vector-icons';

import { theme } from '../../styles/theme';

interface Demand {
  id: string;

  protocol: string;

  title: string;

  category: string;

  department: string;

  description: string;

  address: string;

  status: string;

  priority: string;

  imageUrl?: string;

  createdAt: string;
}

export default function MyDemandsScreen() {

  const navigation =
    useNavigation<any>();

  const [demands, setDemands] =
    useState<Demand[]>([]);

  const [loading, setLoading] =
    useState(true);

  /*
    Busca demandas do usuário.
  */

  async function loadDemands() {

    try {

      const userId =
        auth.currentUser?.uid;

      if (!userId) {
        return;
      }

      const demandsQuery =
        query(
          collection(db, 'demands'),

          where(
            'userId',
            '==',
            userId,
          ),
        );

      const querySnapshot =
        await getDocs(
          demandsQuery,
        );

      const list: Demand[] = [];

      querySnapshot.forEach((doc) => {

        list.push({
          id: doc.id,

          ...doc.data(),
        } as Demand);
      });

      setDemands(list);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  }

  /*
    Cor do status.
  */

  function getStatusColor(
    status: string,
  ) {

    switch (status) {

      case 'Aberto':
        return '#EAB308';

      case 'Em análise':
        return '#3B82F6';

      case 'Resolvido':
        return '#22C55E';

      default:
        return '#FFF';
    }
  }

  useEffect(() => {

    loadDemands();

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
    <View style={styles.container}>

      <Text style={styles.title}>
        Minhas Solicitações
      </Text>

      <FlatList
        data={demands}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="document-text"
              size={80}
              color="#475569"
            />

            <Text style={styles.emptyText}>
              Nenhuma solicitação encontrada.
            </Text>
          </View>
        }
        renderItem={({ item }) => (

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.card}
            onPress={() =>
              navigation.navigate(
                'DemandDetails',
                {
                  demandId: item.id,
                },
              )
            }
          >

            <View style={styles.protocolContainer}>
              <Text style={styles.protocol}>
                {item.protocol}
              </Text>
            </View>

            <Text style={styles.cardTitle}>
              {item.title}
            </Text>

            <View style={styles.infoRow}>
              <Ionicons
                name="grid"
                size={18}
                color="#94A3B8"
              />

              <Text style={styles.cardText}>
                {item.category}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="business"
                size={18}
                color="#94A3B8"
              />

              <Text style={styles.cardText}>
                {item.department}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="location"
                size={18}
                color="#94A3B8"
              />

              <Text style={styles.cardText}>
                {item.address}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="warning"
                size={18}
                color="#94A3B8"
              />

              <Text style={styles.cardText}>
                Prioridade:
                {' '}
                {item.priority}
              </Text>
            </View>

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
              <Text style={styles.statusText}>
                {item.status}
              </Text>
            </View>

            {item.imageUrl ? (
              <Image
                source={{
                  uri: item.imageUrl,
                }}
                style={styles.image}
              />
            ) : null}

            <Text style={styles.date}>
              Criado em:
              {' '}
              {new Date(
                item.createdAt,
              ).toLocaleDateString(
                'pt-BR',
              )}
            </Text>

          </TouchableOpacity>
        )}
      />
    </View>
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

  title: {
    color: '#FFF',

    fontSize: 32,

    fontWeight: 'bold',

    marginTop: 60,

    marginBottom: 24,
  },

  emptyContainer: {
    alignItems: 'center',

    marginTop: 120,
  },

  emptyText: {
    color: '#64748B',

    marginTop: 20,

    fontSize: 16,
  },

  card: {
    backgroundColor:
      theme.colors.card,

    padding: 20,

    borderRadius: 24,

    marginBottom: 20,
  },

  protocolContainer: {
    backgroundColor:
      '#1E293B',

    alignSelf: 'flex-start',

    paddingHorizontal: 14,

    paddingVertical: 8,

    borderRadius: 999,
  },

  protocol: {
    color: '#38BDF8',

    fontWeight: 'bold',

    fontSize: 13,
  },

  cardTitle: {
    color: '#FFF',

    fontSize: 22,

    fontWeight: 'bold',

    marginTop: 16,

    marginBottom: 16,
  },

  infoRow: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 10,

    marginBottom: 12,
  },

  cardText: {
    color:
      theme.colors.textSecondary,

    flex: 1,

    fontSize: 15,

    lineHeight: 22,
  },

  statusBadge: {
    alignSelf: 'flex-start',

    paddingHorizontal: 14,

    paddingVertical: 8,

    borderRadius: 999,

    marginTop: 10,

    marginBottom: 18,
  },

  statusText: {
    color: '#FFF',

    fontWeight: 'bold',
  },

  image: {
    width: '100%',

    height: 220,

    borderRadius: 20,

    marginBottom: 18,
  },

  date: {
    color: '#64748B',

    fontSize: 13,
  },
});