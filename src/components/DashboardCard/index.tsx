import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import {
  Ionicons,
} from '@expo/vector-icons';

import { theme } from '../../styles/theme';

type Props = {
  title: string;

  value: string;

  icon: any;

  color: string;
};

export default function DashboardCard({
  title,
  value,
  icon,
  color,
}: Props) {
  return (
    <View style={styles.card}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: color,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={26}
          color="#FFF"
        />
      </View>

      <Text style={styles.value}>
        {value}
      </Text>

      <Text style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,

    backgroundColor:
      theme.colors.card,

    borderRadius: 24,

    padding: 20,

    marginBottom: 16,
  },

  iconContainer: {
    width: 52,

    height: 52,

    borderRadius: 18,

    justifyContent: 'center',

    alignItems: 'center',

    marginBottom: 18,
  },

  value: {
    color: '#FFF',

    fontSize: 30,

    fontWeight: 'bold',
  },

  title: {
    color:
      theme.colors.textSecondary,

    fontSize: 15,

    marginTop: 6,
  },
});