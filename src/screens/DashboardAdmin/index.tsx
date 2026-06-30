import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  theme,
} from '../../styles/theme';

export default function DashboardAdminScreen() {

  return (

    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >

      <Text style={styles.title}>
        Admin GovFlow
      </Text>

      <Text style={styles.subtitle}>
        Painel administrativo
      </Text>

      <View style={styles.card}>

        <Ionicons
          name="people"
          size={40}
          color="#2563EB"
        />

        <Text style={styles.cardTitle}>
          Usuários
        </Text>

        <Text style={styles.cardText}>
          Gerenciar cidadãos e servidores
        </Text>

      </View>

      <View style={styles.card}>

        <Ionicons
          name="business"
          size={40}
          color="#7C3AED"
        />

        <Text style={styles.cardTitle}>
          Secretarias
        </Text>

        <Text style={styles.cardText}>
          Gerenciar departamentos
        </Text>

      </View>

      <View style={styles.card}>

        <Ionicons
          name="list"
          size={40}
          color="#22C55E"
        />

        <Text style={styles.cardTitle}>
          Categorias
        </Text>

        <Text style={styles.cardText}>
          Configurar categorias
        </Text>

      </View>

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

  card: {
    backgroundColor:
      theme.colors.card,
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
  },

  cardTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
  },

  cardText: {
    color:
      theme.colors.textSecondary,
    marginTop: 8,
  },

});