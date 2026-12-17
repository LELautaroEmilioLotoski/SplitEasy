
import dotenv from "dotenv";
import { app } from "./app";
import { AppDataSource } from "./src/config/data-source";

dotenv.config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await AppDataSource.initialize();

    console.log("PostgreSQL conectado correctamente");

    app.listen(PORT, () => {
      console.log(`SplitEasy API ejecutándose en puerto ${PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();
