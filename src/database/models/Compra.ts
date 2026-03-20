import { Model } from '@nozbe/watermelondb';
import { field, date, relation, children } from '@nozbe/watermelondb/decorators';

export default class Compra extends Model {
  static table = 'compras';

  @field('concepto') concepto!: string;
  @field('monto_original') monto_original!: number;
  @field('interes') interes!: number;
  @field('monto_final') monto_final!: number;
  @field('cuotas') cuotas!: number;
  @date('fecha') fecha!: Date;

  @relation('usuarios', 'usuario_id') usuario!: any;
  @relation('tarjetas', 'tarjeta_id') tarjeta!: any;

  @children('pagos') pagos!: any;
}
