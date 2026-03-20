import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { schema } from './schema';
import Usuario from './models/Usuario';
import Tarjeta from './models/Tarjeta';
import Compra from './models/Compra';
import Pago from './models/Pago';

const adapter = new SQLiteAdapter({
  schema,
  jsi: true,
  onSetUpError: error => {
    console.error('Database failed to load:', error);
  }
});

export const database = new Database({
  adapter,
  modelClasses: [
    Usuario,
    Tarjeta,
    Compra,
    Pago,
  ],
});
