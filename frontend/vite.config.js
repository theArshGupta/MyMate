import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => {
  const target =
    loadEnv(mode, process.cwd(), "").API_TARGET || "http://127.0.0.1:8080";
  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            forms: ["react-hook-form", "zod", "@hookform/resolvers/zod"],
            state: [
              "@reduxjs/toolkit/query/react",
              "react-redux",
              "socket.io-client",
            ],
          },
        },
      },
    },
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "**/*.{crt,pem}",
          "**/.git/**",
          "**/.data/**",
          "**/backend/**",
        ],
      },
      host: "127.0.0.1",
      port: 3000,
      strictPort: true,
      proxy: { "/api": { target }, "/socket.io": { target, ws: true } },
    },
  };
});
