import * as SQLite from 'expo-sqlite';

export const DATABASE_NAME = 'water';

export const createTables = async (db: SQLite.SQLiteDatabase) => {
  try {
    // First create the table if it doesn't exist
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
        testImage TEXT,
        syncStatus TEXT NOT NULL DEFAULT 'pending'
      )
    `);

    // Check if we need to migrate from old schema (4 separate image columns)
    try {
      // Try to query the old columns - if they exist, we need to migrate
      await db.getFirstAsync('SELECT onchoImage FROM tests LIMIT 1');
      
      // If we get here, the old columns exist, so we need to migrate
      console.log('Migrating database schema...');
      
      // Create a new table with the correct schema
      await db.execAsync(`
        CREATE TABLE tests_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          participantId TEXT NOT NULL,
          name TEXT NOT NULL,
          age INTEGER NOT NULL,
          gender TEXT NOT NULL,
          location TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          createdBy TEXT NOT NULL,
          userId TEXT,
          testImage TEXT,
          syncStatus TEXT NOT NULL DEFAULT 'pending'
        )
      `);
      
      // Copy data from old table to new table
      await db.execAsync(`
        INSERT INTO tests_new (
          id, participantId, name, age, gender, location, 
          createdAt, createdBy, userId, syncStatus
        )
        SELECT 
          id, participantId, name, age, gender, location,
          createdAt, createdBy, userId, syncStatus
        FROM tests
      `);
      
      // Drop the old table
      await db.execAsync('DROP TABLE tests');
      
      // Rename the new table
      await db.execAsync('ALTER TABLE tests_new RENAME TO tests');
      
      console.log('Database migration completed successfully');
    } catch (error) {
      // If the query fails, it means the old columns don't exist, so no migration needed
      console.log('No migration needed - using existing schema');
    }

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
  testImage?: string;
  syncStatus: 'pending' | 'synced' | 'failed';
}

// export const tests = sqliteTable("tests", {
//   id: integer("id").primaryKey({ autoIncrement: true }),
//   title: text("title").notNull(),
//   description: text("description"),
//   imageUri: text("imageUri"),
// });
