import { randomBytes } from "node:crypto";
import { crearApp } from "./app.ts";
import { conectarPostgres } from "./baseDatosPostgres.ts";
import { crearBaseDatosDemo, cooperativasDemo } from "./demoDb.ts";
import { inicializarBasePostgres } from "./inicializarBasePostgres.ts";

const usarPostgres = Boolean(process.env.PGHOST && process.env.PGDATABASE) && process.env.FERIA_MODO_DEMO !== "true";
const conexion = usarPostgres ? conectarPostgres() : crearBaseDatosDemo();
const tokens = usarPostgres
  ? leerTokensConfigurados(process.env.FERIA_TOKENS_COOPERATIVAS)
  : new Map(cooperativasDemo.map(({ id }) => [id, randomBytes(24).toString("base64url")]));
if (tokens.size === 0) {
  throw new Error("Configurá FERIA_TOKENS_COOPERATIVAS con pares id:token por cooperativa");
}
if (usarPostgres) {
  await inicializarBasePostgres(conexion.baseDatos);
}
const app = crearApp(conexion.baseDatos, tokens);
const puerto = process.env.PORT ? Number(process.env.PORT) : 3000;
const servidor = app.listen(puerto, () => {
  console.log(`API de Feria Andina lista en http://localhost:${puerto}${usarPostgres ? "" : " (demo en memoria)"}`);
  if (!usarPostgres) {
    for (const [cooperativaId, token] of tokens) {
      console.log(`Token demo cooperativa ${cooperativaId}: ${token}`);
    }
  }
});

function leerTokensConfigurados(valor: string | undefined): Map<number, string> {
  const tokens = new Map<number, string>();
  for (const par of valor?.split(",") ?? []) {
    const [idTexto, token] = par.split(":", 2);
    const id = Number(idTexto);
    if (Number.isSafeInteger(id) && id > 0 && token) {
      tokens.set(id, token);
    }
  }
  return tokens;
}

async function cerrarServidor(): Promise<void> {
  servidor.close(async () => {
    await conexion.cerrar();
    process.exit(0);
  });
}

process.on("SIGINT", () => void cerrarServidor());
process.on("SIGTERM", () => void cerrarServidor());
