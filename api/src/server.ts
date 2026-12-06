import { crearApp } from "./app.ts";
import { conectarPostgres } from "./baseDatosPostgres.ts";
import { crearBaseDatosDemo } from "./demoDb.ts";
import { inicializarBasePostgres } from "./inicializarBasePostgres.ts";

const usarPostgres = Boolean(process.env.PGHOST && process.env.PGDATABASE) && process.env.FERIA_MODO_DEMO !== "true";
const conexion = usarPostgres ? conectarPostgres() : crearBaseDatosDemo();
const claves = usarPostgres
  ? leerClavesConfiguradas(process.env.FERIA_CLAVES_COOPERATIVAS)
  : new Map([
      [1, "quebrada-demo"],
      [2, "puna-demo"],
      [3, "valles-demo"],
    ]);
if (claves.size === 0) {
  throw new Error("Configurá FERIA_CLAVES_COOPERATIVAS con pares id:contrasena separados por punto y coma");
}
if (usarPostgres) {
  await inicializarBasePostgres(conexion.baseDatos);
}
const app = crearApp(conexion.baseDatos, claves);
const puerto = process.env.PORT ? Number(process.env.PORT) : 3000;
const servidor = app.listen(puerto, () => {
  console.log(`API de Feria Andina lista en http://localhost:${puerto}${usarPostgres ? "" : " (demo en memoria)"}`);
});

function leerClavesConfiguradas(valor: string | undefined): Map<number, string> {
  const claves = new Map<number, string>();
  for (const par of valor?.split(";") ?? []) {
    const separador = par.indexOf(":");
    const idTexto = par.slice(0, separador);
    const contrasena = par.slice(separador + 1);
    const id = Number(idTexto);
    if (separador > 0 && Number.isSafeInteger(id) && id > 0 && contrasena.length >= 8) {
      claves.set(id, contrasena);
    }
  }
  return claves;
}

async function cerrarServidor(): Promise<void> {
  servidor.close(async () => {
    await conexion.cerrar();
    process.exit(0);
  });
}

process.on("SIGINT", () => void cerrarServidor());
process.on("SIGTERM", () => void cerrarServidor());
