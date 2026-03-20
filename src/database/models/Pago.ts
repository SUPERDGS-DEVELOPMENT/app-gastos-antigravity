import { Model } from '@nozbe/watermelondb';
import { field, date, relation } from '@nozbe/watermelondb/decorators';

export default class Pago extends Model {
  static table = 'pagos';

  @field('numero_cuota') numero_cuota!: number;
  @field('monto') monto!: number;
  @date('fecha_vencimiento') fecha_vencimiento!: Date;
  @field('estado') estado!: string;
  @date('fecha_pago') fecha_pago?: Date;

  @relation('compras', 'compra_id') compra!: any;
}
