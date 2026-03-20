import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
  Pressable,
  Platform,
  ScrollView
} from 'react-native';
import withObservables from '@nozbe/with-observables';
import { database } from '../database';
import Usuario from '../database/models/Usuario';
import Tarjeta from '../database/models/Tarjeta';
import { Ionicons } from '@expo/vector-icons';

interface CatalogosScreenProps {
  usuarios: Usuario[];
  tarjetas: Tarjeta[];
}

const CatalogosScreen: React.FC<CatalogosScreenProps> = ({ usuarios, tarjetas }) => {
  const [activeTab, setActiveTab] = useState<'Titulares' | 'Tarjetas'>('Titulares');
  const [modalVisible, setModalVisible] = useState(false);

  // Estados para Usuarios
  const [nombreUsuario, setNombreUsuario] = useState('');

  // Estados para Tarjetas
  const [nombreTarjeta, setNombreTarjeta] = useState('');
  const [limiteCredito, setLimiteCredito] = useState('');
  const [diaCorte, setDiaCorte] = useState('');
  const [diaPago, setDiaPago] = useState('');

  const guardarUsuario = async () => {
    if (!nombreUsuario.trim()) {
      Alert.alert('Error', 'Ingrese el nombre del titular');
      return;
    }
    try {
      await database.write(async () => {
        await database.collections.get<Usuario>('usuarios').create(usuario => {
          usuario.nombre = nombreUsuario.trim();
        });
      });
      setNombreUsuario('');
      setModalVisible(false);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo guardar el titular');
    }
  };

  const guardarTarjeta = async () => {
    if (!nombreTarjeta.trim() || !limiteCredito.trim() || !diaCorte.trim() || !diaPago.trim()) {
      Alert.alert('Error', 'Complete todos los campos de la tarjeta');
      return;
    }

    const limite = parseFloat(limiteCredito);
    const corte = parseInt(diaCorte);
    const pago = parseInt(diaPago);

    if (isNaN(limite) || isNaN(corte) || isNaN(pago)) {
      Alert.alert('Error', 'Límite, corte y pago deben ser números válidos mayores a 0');
      return;
    }

    try {
      await database.write(async () => {
        await database.collections.get<Tarjeta>('tarjetas').create(tarjeta => {
          tarjeta.nombre = nombreTarjeta.trim();
          tarjeta.limite_credito = limite;
          tarjeta.dia_corte = corte;
          tarjeta.dia_pago = pago;
        });
      });
      setNombreTarjeta('');
      setLimiteCredito('');
      setDiaCorte('');
      setDiaPago('');
      setModalVisible(false);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo guardar la tarjeta');
    }
  };

  const resetModals = () => {
    setNombreUsuario('');
    setNombreTarjeta('');
    setLimiteCredito('');
    setDiaCorte('');
    setDiaPago('');
    setModalVisible(false);
  };

  const formatCurrency = (amount: number) => {
    return '$' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  };

  const renderUsuarioItem = ({ item }: { item: Usuario }) => (
    <View style={styles.card}>
      <View style={styles.cardIcon}>
        <Ionicons name="person" size={24} color="#3b82f6" />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.nombre}</Text>
      </View>
    </View>
  );

  const renderTarjetaItem = ({ item }: { item: Tarjeta }) => (
    <View style={styles.card}>
      <View style={[styles.cardIcon, { backgroundColor: '#f0fdf4' }]}>
        <Ionicons name="card" size={24} color="#22c55e" />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.nombre}</Text>
        <Text style={styles.cardSubtitle}>
          Corte: {item.dia_corte} | Pago: {item.dia_pago} | Límite: {formatCurrency(item.limite_credito)}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* TABS SEGMENTADOS */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'Titulares' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Titulares')}
        >
          <Text style={[styles.tabText, activeTab === 'Titulares' && styles.tabTextActive]}>Titulares</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'Tarjetas' && styles.tabButtonActive]}
          onPress={() => setActiveTab('Tarjetas')}
        >
          <Text style={[styles.tabText, activeTab === 'Tarjetas' && styles.tabTextActive]}>Tarjetas</Text>
        </TouchableOpacity>
      </View>

      {/* LISTAS */}
      {activeTab === 'Titulares' ? (
        <FlatList
          data={usuarios}
          keyExtractor={(item) => item.id}
          renderItem={renderUsuarioItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay titulares guardados</Text>}
        />
      ) : (
        <FlatList
          data={tarjetas}
          keyExtractor={(item) => item.id}
          renderItem={renderTarjetaItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay tarjetas guardadas</Text>}
        />
      )}

      {/* FLOATING ACTION BUTTON */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      {/* MODAL PARA CREACIÓN */}
      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={resetModals}
      >
        <Pressable style={styles.modalOverlay} onPress={resetModals}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeTab === 'Titulares' ? 'Nuevo Titular' : 'Nueva Tarjeta'}
              </Text>
              <TouchableOpacity onPress={resetModals}>
                <Ionicons name="close-circle" size={28} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              {activeTab === 'Titulares' ? (
                <View>
                  <Text style={styles.label}>Nombre completo</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. Juan Pérez"
                    placeholderTextColor="#94a3b8"
                    value={nombreUsuario}
                    onChangeText={setNombreUsuario}
                    autoCapitalize="words"
                  />
                  <TouchableOpacity style={styles.submitButton} onPress={guardarUsuario} activeOpacity={0.8}>
                    <Text style={styles.submitButtonText}>Guardar Titular</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  <Text style={styles.label}>Nombre de la Tarjeta</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. Bancomer 4654, Nu 1234"
                    placeholderTextColor="#94a3b8"
                    value={nombreTarjeta}
                    onChangeText={setNombreTarjeta}
                  />
  
                  <Text style={styles.label}>Límite de Crédito</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. 50000"
                    placeholderTextColor="#94a3b8"
                    value={limiteCredito}
                    onChangeText={setLimiteCredito}
                    keyboardType="numeric"
                  />
  
                  <View style={styles.row}>
                    <View style={styles.col}>
                      <Text style={styles.label}>Día Corte</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Ej. 15"
                        placeholderTextColor="#94a3b8"
                        value={diaCorte}
                        onChangeText={setDiaCorte}
                        keyboardType="numeric"
                        maxLength={2}
                      />
                    </View>
                    <View style={styles.col}>
                      <Text style={styles.label}>Día Pago</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Ej. 5"
                        placeholderTextColor="#94a3b8"
                        value={diaPago}
                        onChangeText={setDiaPago}
                        keyboardType="numeric"
                        maxLength={2}
                      />
                    </View>
                  </View>
  
                  <TouchableOpacity style={[styles.submitButton, { backgroundColor: '#22c55e' }]} onPress={guardarTarjeta} activeOpacity={0.8}>
                    <Text style={styles.submitButtonText}>Guardar Tarjeta</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  tabContainer: {
    flexDirection: 'row',
    margin: 16,
    backgroundColor: '#e2e8f0',
    borderRadius: 14,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748b',
  },
  tabTextActive: {
    color: '#3b82f6',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Espacio para el FAB
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    marginTop: 40,
    fontSize: 15,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3b82f6',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)', // Oscuro semi-opaco
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1e293b',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  col: {
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  }
});

const enhance = withObservables([], () => ({
  usuarios: database.collections.get<Usuario>('usuarios').query().observe(),
  tarjetas: database.collections.get<Tarjeta>('tarjetas').query().observe(),
}));

export default enhance(CatalogosScreen);
