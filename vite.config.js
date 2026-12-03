import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/precos-pb": {
        target: "https://menorpreco.notaparaiba.pb.gov.br",
        changeOrigin: true,
        rewrite: (caminho) => caminho.replace(/^\/precos-pb/, "/api/v1"),
      },
      "/precos-pr": {
        target: "https://menorpreco.notaparana.pr.gov.br",
        changeOrigin: true,
        rewrite: (caminho) => caminho.replace(/^\/precos-pr/, "/api/v1"),
      },
      "/precos-al": {
        target: "https://economiza.alagoas.gov.br",
        changeOrigin: true,
        rewrite: (caminho) => caminho.replace(/^\/precos-al/, "/api/v3"),
      },
    },
  },
});