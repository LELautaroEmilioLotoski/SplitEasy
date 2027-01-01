import "dotenv/config";
import { app } from "./app";
import { AppDataSource } from "./src/config/data-source";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await AppDataSource.initialize();

    console.log("PostgreSQL conectado correctamente");

    app.listen(Number(PORT), "0.0.0.0", () => {
      console.log(`SplitEasy API ejecutándose en puerto ${Number(PORT)}`);
    });
  } catch (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();