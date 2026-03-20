import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import withObservables from '@nozbe/with-observables';
import { database } from '../database';
import Pago from '../database/models/Pago';

interface ProximosPagosScreenProps {
  pagos: Pago[];
}

const ProximosPagosScreen: React.FC<ProximosPagosScreenProps> = ({ pagos }) => {
  return (
    <View style={styles.container}>
      <FlatList
        data={pagos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text>Cuota: {item.numero_cuota}</Text>
            <Text>Monto: ${item.monto}</Text>
            <Text>Vencimiento: {new Date(item.fecha_vencimiento).toLocaleDateString()}</Text>
            <Text>Estado: {item.estado}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No hay próximos pagos</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  item: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#f9f9f9'
  },
  empty: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888'
  }
});

const enhance = withObservables([], () => ({
  pagos: database.collections.get<Pago>('pagos').query().observe(),
}));

export default enhance(ProximosPagosScreen);
