import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const raizWeb = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: raizWeb,
  server: {
    proxy: {
      "/auth": "http://localhost:3000",
      "/productos": "http://localhost:3000",
      "/pedidos": "http://localhost:3000",
    },
  },
});
