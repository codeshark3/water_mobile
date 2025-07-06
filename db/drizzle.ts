import * as SQLite from 'expo-sqlite';
import { DATABASE_NAME, createTables } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = SQLite.openDatabaseSync(DATABASE_NAME);
    await createTables(db);
  }
  return db;
};

export { DATABASE_NAME };
