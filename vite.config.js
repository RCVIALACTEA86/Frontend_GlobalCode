import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, lazyPlugins } from "vite-plus";

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 5120,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://localhost:5110",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, "/apiglobalcode"),
      },
    },
  },
  preview: {
    port: 5120,
    strictPort: true,
  },
  fmt: {},
  lint: {
    plugins: ["react", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
  },
  plugins: lazyPlugins(() => [react(), tailwindcss()]),
});
