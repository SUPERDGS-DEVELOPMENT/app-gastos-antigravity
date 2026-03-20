import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { View, Text } from 'react-native';

// Importamos nuestras pantallas reales
import CatalogosScreen from '../screens/CatalogosScreen';
import ComprasScreen from '../screens/ComprasScreen';
import ProximosPagosScreen from '../screens/ProximosPagosScreen';

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

// Pantalla provisional de placeholders para las que aún no hacemos
const DummyScreen = ({ route }: any) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{route.name}</Text>
  </View>
);

function HomeTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      {/* ¡Aquí conectamos la nueva pantalla de Compras! */}
      <Tab.Screen name="Compras" component={ComprasScreen} />

      <Tab.Screen name="Próximos Pagos" component={ProximosPagosScreen} />
      <Tab.Screen name="Historial" component={DummyScreen} options={{ title: 'Historial y Filtros' }} />
      <Tab.Screen name="Reportes" component={DummyScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Drawer.Navigator initialRouteName="Inicio">
        <Drawer.Screen name="Inicio" component={HomeTabs} options={{ title: 'Control de Pagos Pro' }} />
        <Drawer.Screen name="Catálogos" component={CatalogosScreen} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}