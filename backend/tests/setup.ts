import { config } from "dotenv";

config({ path: ".env.test", override: true, quiet: true });

process.env.FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";