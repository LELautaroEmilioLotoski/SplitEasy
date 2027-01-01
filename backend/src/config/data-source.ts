import "dotenv/config";
import "reflect-metadata";
import { DataSource } from "typeorm";
import { join } from "path";

import { Group } from "../entities/Group";
import { Participant } from "../entities/Participant";
import { Expense } from "../entities/Expense";
import { ExpenseShare } from "../entities/ExpenseShare";
import { Settlement } from "../entities/Settlement";

export const AppDataSource = new DataSource({
  type: "postgres",

  ...(process.env.DATABASE_URL
    ? {
        url: process.env.DATABASE_URL,
        ssl: {
          rejectUnauthorized: true,
        },
      }
    : {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 5432),
        username: process.env.DB_USERNAME || process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE || process.env.DB_NAME,
      }),

  synchronize: false,

  entities: [Group, Participant, Expense, ExpenseShare, Settlement],

  migrations:
    process.env.NODE_ENV === "test"
      ? []
      : [join(__dirname, "../migrations/*{.js,.ts}")],
});