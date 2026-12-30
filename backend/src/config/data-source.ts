
import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { Group } from "../entities/Group";
import { Participant } from "../entities/Participant";
import { Expense } from "../entities/Expense";
import { ExpenseShare } from "../entities/ExpenseShare";
import { Settlement } from "../entities/Settlement";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || process.env.DB_NAME,
  synchronize: false,
  entities: [Group, Participant, Expense, ExpenseShare, Settlement],
  migrations: process.env.NODE_ENV === "test" ? [] : ["src/migrations/*.ts"],
});
