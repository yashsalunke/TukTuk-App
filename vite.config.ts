import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "firebase-messaging-sw.ts",
      registerType: "prompt",
      manifest: {
        name: "Tuk Tuk 11",
        short_name: "Tuk Tuk 11",
        theme_color: "#0b5d3b",
        background_color: "#f6f8f6",
        display: "standalone",
        icons: [
          {
            src: "/icons/icon-192.png?v=2",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/icon-512.png?v=2",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});
