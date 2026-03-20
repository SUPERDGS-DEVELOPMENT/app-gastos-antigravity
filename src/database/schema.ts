import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'usuarios',
      columns: [
        { name: 'nombre', type: 'string' },
      ],
    }),
    tableSchema({
      name: 'tarjetas',
      columns: [
        { name: 'nombre', type: 'string' },
        { name: 'limite_credito', type: 'number' },
        { name: 'dia_corte', type: 'number' },
        { name: 'dia_pago', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'compras',
      columns: [
        { name: 'concepto', type: 'string' },
        { name: 'monto_original', type: 'number' },
        { name: 'interes', type: 'number' },
        { name: 'monto_final', type: 'number' },
        { name: 'cuotas', type: 'number' },
        { name: 'fecha', type: 'number' },
        { name: 'usuario_id', type: 'string', isIndexed: true },
        { name: 'tarjeta_id', type: 'string', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'pagos',
      columns: [
        { name: 'compra_id', type: 'string', isIndexed: true },
        { name: 'numero_cuota', type: 'number' },
        { name: 'monto', type: 'number' },
        { name: 'fecha_vencimiento', type: 'number' },
        { name: 'estado', type: 'string' },
        { name: 'fecha_pago', type: 'number', isOptional: true },
      ],
    }),
  ],
});
