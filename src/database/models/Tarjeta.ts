import { Model } from '@nozbe/watermelondb';
import { field, children } from '@nozbe/watermelondb/decorators';

export default class Tarjeta extends Model {
  static table = 'tarjetas';

  @field('nombre') nombre!: string;
  @field('limite_credito') limite_credito!: number;
  @field('dia_corte') dia_corte!: number;
  @field('dia_pago') dia_pago!: number;

  @children('compras') compras!: any;
}
