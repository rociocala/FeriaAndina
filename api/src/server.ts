import { crearApp } from "./app.ts";
import { conectarPostgres } from "./baseDatosPostgres.ts";
import { crearBaseDatosDemo } from "./demoDb.ts";
import { inicializarBasePostgres } from "./inicializarBasePostgres.ts";

const usarPostgres = Boolean(process.env.PGHOST && process.env.PGDATABASE) && process.env.FERIA_MODO_DEMO !== "true";
const conexion = usarPostgres ? conectarPostgres() : crearBaseDatosDemo();
if (usarPostgres) {
  await inicializarBasePostgres(conexion.baseDatos);
}
const app = crearApp(conexion.baseDatos);
const puerto = process.env.PORT ? Number(process.env.PORT) : 3000;
const servidor = app.listen(puerto, () => {
  console.log(`API de Feria Andina lista en http://localhost:${puerto}${usarPostgres ? "" : " (demo en memoria)"}`);
});

async function cerrarServidor(): Promise<void> {
  servidor.close(async () => {
    await conexion.cerrar();
    process.exit(0);
  });
}

process.on("SIGINT", () => void cerrarServidor());
process.on("SIGTERM", () => void cerrarServidor());
