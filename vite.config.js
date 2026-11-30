import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  build: { target: "es2022" }, // top-level await is used by the dev-only mock switch
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.png", "icons/apple-touch-icon.png"],
      manifest: {
        name: "Raxie",
        short_name: "Raxie",
        description: "Your personal space to plan, reflect and grow.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#fff3f7",
        theme_color: "#fde3eb",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Cache the app shell (JS/CSS/HTML/images) so Raxie opens instantly and offline.
        globPatterns: ["**/*.{js,css,html,png,jpg,svg,woff2}"],
        navigateFallback: "/index.html",
        // Supabase (auth + data) is deliberately NOT cached: it always goes to the network
        // so users never see or save stale data.
      },
    }),
  ],
});
