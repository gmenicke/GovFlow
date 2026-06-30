import React from 'react';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import LoginScreen
from '../screens/Login';

import RegisterScreen
from '../screens/Register';

import HomeScreen
from '../screens/Home';

import CreateDemandScreen
from '../screens/CreateDemand';

import MyDemandsScreen
from '../screens/MyDemands';

import ProfileScreen
from '../screens/Profile';

import DemandDetailsScreen
from '../screens/DemandDetails';

import EditDemandScreen
from '../screens/EditDemand';

import DashboardPrefeituraScreen
from '../screens/DashboardPrefeitura';

import DashboardAdminScreen
from '../screens/DashboardAdmin';

export type RootStackParamList = {

  Login: undefined;

  Register: undefined;

  Home: undefined;

  CreateDemand: undefined;

  MyDemands: undefined;

  Profile: undefined;

  DashboardPrefeitura: undefined;

  DashboardAdmin: undefined;

  EditDemand: {
    demandId: string;
  };

  DemandDetails: {
    demandId: string;
  };

};

const Stack =
createNativeStackNavigator<
RootStackParamList
>();

export default function Routes() {

  return (

    <NavigationContainer>

      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >

        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />

        <Stack.Screen
          name="Register"
          component={RegisterScreen}
        />

        <Stack.Screen
          name="Home"
          component={HomeScreen}
        />

        <Stack.Screen
          name="CreateDemand"
          component={CreateDemandScreen}
        />

        <Stack.Screen
          name="MyDemands"
          component={MyDemandsScreen}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
        />

        <Stack.Screen
          name="EditDemand"
          component={EditDemandScreen}
        />

        <Stack.Screen
          name="DemandDetails"
          component={DemandDetailsScreen}
        />

        <Stack.Screen
          name="DashboardPrefeitura"
          component={DashboardPrefeituraScreen}
        />

        <Stack.Screen
          name="DashboardAdmin"
          component={DashboardAdminScreen}
        />

      </Stack.Navigator>

    </NavigationContainer>

  );

}