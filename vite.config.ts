import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const pages = process.env.GITHUB_PAGES === "true";
const base = pages ? "/doroga-a1/" : "/";

export default defineConfig({
  base,
  server: { allowedHosts: true },
  preview: { allowedHosts: true },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png", "data/*.json"],
      manifest: {
        name: "Дорога A — теория и устный экзамен",
        short_name: "Дорога A",
        description:
          "Подготовка к ирландскому Driver Theory Test и устным вопросам категории A. Не является официальным приложением RSA.",
        lang: "ru",
        dir: "ltr",
        display: "standalone",
        orientation: "portrait",
        background_color: "#10211c",
        theme_color: "#10211c",
        start_url: base,
        scope: base,
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icon-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        cacheId: "doroga-a-v6",
        globPatterns: ["**/*.{js,css,html,svg,png,json,webmanifest}"],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [new RegExp(`^${base}data/`)],
      },
    }),
  ],
});
