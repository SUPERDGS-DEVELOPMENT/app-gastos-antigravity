import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ScrollView,
  Modal,
  FlatList,
  Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import withObservables from '@nozbe/with-observables';
import { database } from '../database';
import Usuario from '../database/models/Usuario';
import Tarjeta from '../database/models/Tarjeta';
import Compra from '../database/models/Compra';
import Pago from '../database/models/Pago';

interface ComprasScreenProps {
  usuarios: Usuario[];
  tarjetas: Tarjeta[];
}

type SelectorType = 'Usuario' | 'Tarjeta' | null;

const ComprasScreen: React.FC<ComprasScreenProps> = ({ usuarios, tarjetas }) => {
  // Estados para formulario
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<Usuario | null>(null);
  const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState<Tarjeta | null>(null);
  const [concepto, setConcepto] = useState('');
  const [costoCompra, setCostoCompra] = useState(''); // Monto original sin intereses
  const [montoCuota, setMontoCuota] = useState(''); // Cuánto se pagará al mes
  const [numeroCuotas, setNumeroCuotas] = useState(''); // Número de meses

  // Estados de Modales Seleccionadores
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [tipoSelector, setTipoSelector] = useState<SelectorType>(null);

  // Funciones de cálculo interactivo
  const costoNum = parseFloat(costoCompra) || 0;
  const cuotaNum = parseFloat(montoCuota) || 0;
  const cuotasNum = parseInt(numeroCuotas, 10) || 0;

  const montoTotal = cuotaNum * cuotasNum;
  const interesGenerado = montoTotal > costoNum ? montoTotal - costoNum : 0;

  // Manejo de selectores
  const abrirSelector = (tipo: SelectorType) => {
    setTipoSelector(tipo);
    setSelectorVisible(true);
  };

  const seleccionarItem = (item: any) => {
    if (tipoSelector === 'Usuario') {
      setUsuarioSeleccionado(item);
    } else {
      setTarjetaSeleccionada(item);
    }
    setSelectorVisible(false);
  };

  const formatCurrency = (amount: number) => {
    return '$' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  };

  // Función Principal: Registrar Compra
  const registrarCompra = async () => {
    // Validaciones
    if (!usuarioSeleccionado) return Alert.alert('Error', 'Debe seleccionar un titular.');
    if (!tarjetaSeleccionada) return Alert.alert('Error', 'Debe seleccionar una tarjeta.');
    if (!concepto.trim()) return Alert.alert('Error', 'Debe ingresar el concepto de la compra.');
    if (costoNum <= 0) return Alert.alert('Error', 'El costo de la compra debe ser mayor a 0.');
    if (cuotaNum <= 0) return Alert.alert('Error', 'El monto de la cuota debe ser mayor a 0.');
    if (cuotasNum <= 0) return Alert.alert('Error', 'El número de cuotas debe ser mayor a 0.');
    if (montoTotal < costoNum) return Alert.alert('Error', 'El monto total (cuota × meses) no puede ser menor al costo de la compra.');

    try {
      await database.write(async () => {
        const comprasCollection = database.collections.get<Compra>('compras');
        const pagosCollection = database.collections.get<Pago>('pagos');
        const fechaActual = new Date();

        // Creamos la Compra "preparada"
        const compraToCreate = comprasCollection.prepareCreate(compra => {
          compra.concepto = concepto.trim();
          compra.monto_original = costoNum;
          compra.interes = interesGenerado;
          compra.monto_final = montoTotal;
          compra.cuotas = cuotasNum;
          compra.fecha = fechaActual;
          compra.usuario.set(usuarioSeleccionado);
          compra.tarjeta.set(tarjetaSeleccionada);
        });

        const recordsToBatch: any[] = [compraToCreate];

        // Iterar para generar los Pagos
        for (let i = 1; i <= cuotasNum; i++) {
          const fechaVencimiento = new Date(fechaActual);
          
          // Sumamos meses a la fecha actual para proyectar al futuro
          fechaVencimiento.setMonth(fechaVencimiento.getMonth() + i);
          
          const año = fechaVencimiento.getFullYear();
          const mes = fechaVencimiento.getMonth();
          
          // Aseguramos que el día de pago sea válido en ese mes (ej. febrero 28/29 en vez de 31)
          const diasEnMes = new Date(año, mes + 1, 0).getDate();
          const diaValido = Math.min(tarjetaSeleccionada.dia_pago, diasEnMes);
          
          fechaVencimiento.setFullYear(año, mes, diaValido);

          const pagoToCreate = pagosCollection.prepareCreate(pago => {
            pago.numero_cuota = i;
            pago.monto = cuotaNum;
            pago.fecha_vencimiento = fechaVencimiento;
            pago.estado = 'Pendiente';
            pago.compra.set(compraToCreate);
          });

          recordsToBatch.push(pagoToCreate);
        }

        // Ejecutar toda la transacción en un Batch (Lote)
        await database.batch(...recordsToBatch);
      });

      Alert.alert('Éxito', 'Compra y pagos generados correctamente.');
      
      // Limpiar formulario
      setUsuarioSeleccionado(null);
      setTarjetaSeleccionada(null);
      setConcepto('');
      setCostoCompra('');
      setMontoCuota('');
      setNumeroCuotas('');

    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Ocurrió un problema al registrar la compra y sus pagos.');
    }
  };

  // Renderizadores del modal
  const renderItemSelector = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.selectorItem} 
      onPress={() => seleccionarItem(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.selectorIcon, { backgroundColor: tipoSelector === 'Usuario' ? '#eff6ff' : '#f0fdf4' }]}>
        <Ionicons name={tipoSelector === 'Usuario' ? 'person' : 'card'} size={24} color={tipoSelector === 'Usuario' ? '#3b82f6' : '#22c55e'} />
      </View>
      <View>
        <Text style={styles.selectorItemText}>{item.nombre}</Text>
        {tipoSelector === 'Tarjeta' && (
          <Text style={styles.selectorItemSub}>
            Día de pago: {(item as Tarjeta).dia_pago}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Registrar Compra</Text>
        <Text style={styles.headerSubtitle}>Registra pagos y calcula intereses automáticamente</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Titular de la Compra</Text>
        <TouchableOpacity style={styles.selectorButton} onPress={() => abrirSelector('Usuario')} activeOpacity={0.8}>
          <Text style={[styles.selectorButtonText, !usuarioSeleccionado && styles.placeholderText]}>
            {usuarioSeleccionado ? usuarioSeleccionado.nombre : 'Seleccione un titular'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#94a3b8" />
        </TouchableOpacity>

        <Text style={styles.label}>Tarjeta a utilizar</Text>
        <TouchableOpacity style={styles.selectorButton} onPress={() => abrirSelector('Tarjeta')} activeOpacity={0.8}>
          <Text style={[styles.selectorButtonText, !tarjetaSeleccionada && styles.placeholderText]}>
            {tarjetaSeleccionada ? tarjetaSeleccionada.nombre : 'Seleccione una tarjeta'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#94a3b8" />
        </TouchableOpacity>

        <Text style={styles.label}>Concepto de la Compra</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. iPhone 15 Pro, Computadora"
          placeholderTextColor="#94a3b8"
          value={concepto}
          onChangeText={setConcepto}
        />

        <View style={styles.row}>
          <View style={styles.col}>
            <Text style={styles.label}>Costo (Base)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. 15000"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              value={costoCompra}
              onChangeText={setCostoCompra}
            />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}># de Cuotas (Meses)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. 12"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              value={numeroCuotas}
              onChangeText={setNumeroCuotas}
            />
          </View>
        </View>

        <Text style={styles.label}>Monto de Cuota Mensual</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. 1600"
          placeholderTextColor="#94a3b8"
          keyboardType="numeric"
          value={montoCuota}
          onChangeText={setMontoCuota}
        />
      </View>

      {/* Tarjeta de Resumen Matemático */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Monto Total a Pagar</Text>
          <Text style={styles.summaryValue}>{formatCurrency(montoTotal)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Interés Generado</Text>
          <Text style={[styles.summaryValue, interesGenerado > 0 ? styles.interestText : {}]}>
            {formatCurrency(interesGenerado)}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={registrarCompra} activeOpacity={0.8}>
        <Ionicons name="checkmark-circle" size={24} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.submitButtonText}>Registrar Compra</Text>
      </TouchableOpacity>

      {/* MODAL REUTILIZABLE PARA SELECCIONAR TITULAR O TARJETA */}
      <Modal
        visible={selectorVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectorVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setSelectorVisible(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Seleccionar {tipoSelector}
              </Text>
              <TouchableOpacity onPress={() => setSelectorVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#94a3b8" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={tipoSelector === 'Usuario' ? usuarios : tarjetas}
              keyExtractor={(item) => item.id}
              renderItem={renderItemSelector}
              contentContainerStyle={{ paddingBottom: 20 }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No hay registros guardados. Ve a Catálogos.</Text>
              }
            />
          </Pressable>
        </Pressable>
      </Modal>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    marginBottom: 24,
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
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  selectorButtonText: {
    fontSize: 16,
    color: '#1e293b',
  },
  placeholderText: {
    color: '#94a3b8',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  col: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  interestText: {
    color: '#ef4444',
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 16,
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3b82f6',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: -5 },
    elevation: 20,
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
  selectorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  selectorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  selectorItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  selectorItemSub: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    marginTop: 40,
    fontSize: 15,
  }
});

const enhance = withObservables([], () => ({
  usuarios: database.collections.get<Usuario>('usuarios').query().observe(),
  tarjetas: database.collections.get<Tarjeta>('tarjetas').query().observe(),
}));

export default enhance(ComprasScreen);
