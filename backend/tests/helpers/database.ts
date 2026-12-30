import { AppDataSource } from "../../src/config/data-source";


const TABLES = ["settlements", "expense_shares", "expenses", "participants", "groups"];

export async function initTestDatabase(): Promise<void> {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const databaseName = String(AppDataSource.options.database ?? "");

  if (!databaseName.endsWith("_test")) {
    await AppDataSource.destroy();
    throw new Error(
      `Las pruebas solo pueden correr contra una base cuyo nombre termine en "_test" (actual: "${databaseName}")`
    );
  }

  await AppDataSource.synchronize(true);
}

export async function resetDatabase(): Promise<void> {
  const tableList = TABLES.map((table) => `"${table}"`).join(", ");
  await AppDataSource.query(`TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE`);
}

export async function closeTestDatabase(): Promise<void> {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
}