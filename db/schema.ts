import * as SQLite from 'expo-sqlite';

export const DATABASE_NAME = 'water';

export const createTables = async (db: SQLite.SQLiteDatabase) => {
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS tests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        participantId TEXT NOT NULL,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        gender TEXT NOT NULL,
        location TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        createdBy TEXT NOT NULL,
        userId TEXT,
        onchoImage TEXT,
        schistoImage TEXT,
        lfImage TEXT,
        helminthImage TEXT,
        syncStatus TEXT NOT NULL DEFAULT 'pending'
      )
    `);
    console.log('Tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  }
};

export interface Test {
  id?: number;
  participantId: string;
  name: string;
  age: number;
  gender: string;
  location: string;
  createdAt: string;
  createdBy: string;
  userId?: string;  // User ID for foreign key reference
  onchoImage?: string;
  schistoImage?: string;
  lfImage?: string;
  helminthImage?: string;
  syncStatus: 'pending' | 'synced' | 'failed';
}

// export const tests = sqliteTable("tests", {
//   id: integer("id").primaryKey({ autoIncrement: true }),
//   title: text("title").notNull(),
//   description: text("description"),
//   imageUri: text("imageUri"),
// });
