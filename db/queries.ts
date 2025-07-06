import * as SQLite from 'expo-sqlite';
import { createTables, DATABASE_NAME, Test } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = SQLite.openDatabaseSync(DATABASE_NAME);
    await createTables(db);
  }
  return db;
};

export const createTest = async (test: Omit<Test, 'id'>): Promise<Test> => {
  const database = await getDatabase();
  const result = await database.runAsync(
    `INSERT INTO tests (
      participantId, name, age, gender, location, createdAt, createdBy, 
      onchoImage, schistoImage, lfImage, helminthImage, syncStatus
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      test.participantId,
      test.name,
      test.age,
      test.gender,
      test.location,
      test.createdAt,
      test.createdBy,
      test.onchoImage || null,
      test.schistoImage || null,
      test.lfImage || null,
      test.helminthImage || null,
      test.syncStatus
    ]
  );
  
  return {
    ...test,
    id: result.lastInsertRowId as number
  };
};

export const getTests = async (): Promise<Test[]> => {
  const database = await getDatabase();
  const result = await database.getAllAsync<Test>('SELECT * FROM tests ORDER BY id DESC');
  return result;
};

export const getTestById = async (id: number): Promise<Test | null> => {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Test>('SELECT * FROM tests WHERE id = ?', [id]);
  return result || null;
};

export const updateTest = async (id: number, test: Partial<Test>): Promise<void> => {
  const database = await getDatabase();
  const fields = Object.keys(test).filter(key => key !== 'id');
  const values = Object.values(test).filter(value => value !== undefined);
  
  if (fields.length === 0) return;
  
  const setClause = fields.map(field => `${field} = ?`).join(', ');
  const sql = `UPDATE tests SET ${setClause} WHERE id = ?`;
  
  await database.runAsync(sql, [...values, id]);
};

export const deleteTest = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM tests WHERE id = ?', [id]);
};

export const getPendingTests = async (): Promise<Test[]> => {
  const database = await getDatabase();
  const result = await database.getAllAsync<Test>(
    'SELECT * FROM tests WHERE syncStatus IN (?, ?) ORDER BY id DESC',
    ['pending', 'failed']
  );
  return result;
};

export const updateTestSyncStatus = async (
  id: number,
  status: 'synced' | 'failed' | 'pending'
): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync('UPDATE tests SET syncStatus = ? WHERE id = ?', [status, id]);
};

export const createTestWithSync = async (
  test: Omit<Test, 'id'>,
  isConnected: boolean
): Promise<{ success: boolean; offline: boolean }> => {
  const testWithStatus: Omit<Test, 'id'> = {
    ...test,
    syncStatus: isConnected ? 'synced' : 'pending',
  };
  await createTest(testWithStatus);
  return { success: true, offline: !isConnected };
};

export const getLocalTestCount = async (): Promise<number> => {
  const database = await getDatabase();
  const result = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM tests WHERE syncStatus IN (?, ?)',
    ['pending', 'failed']
  );
  return result?.count || 0;
};

export const getUploadedTestCount = async (): Promise<number> => {
  const database = await getDatabase();
  const result = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM tests WHERE syncStatus = ?',
    ['synced']
  );
  return result?.count || 0;
};
