import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: "/A3-Professor-Diego/",
    plugins: [react()],
    server: {
      proxy: {
        "/api-precos": {
          target: "https://grocery-pricing-api.p.rapidapi.com",
          changeOrigin: true,
          rewrite: (caminho) => caminho.replace(/^\/api-precos/, ""),
          headers: {
            "x-rapidapi-key": env.RAPIDAPI_KEY || "",
            "x-rapidapi-host": "grocery-pricing-api.p.rapidapi.com",
          },
        },
      },
    },
  };
});