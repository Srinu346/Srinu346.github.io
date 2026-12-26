import { defineConfig } from "vite";
export default defineConfig({
  publicDir: false,
  plugins: [
    {
      name: "react-source",
      apply: "serve",
      transformIndexHtml(html) {
        return html.replace(
          '<script src="assets/app.js"></script>',
          '<script type="module" src="/src/main.tsx"></script>',
        );
      },
    },
  ],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "assets",
    emptyOutDir: false,
    lib: {
      entry: "src/main.tsx",
      formats: ["iife"],
      name: "Portfolio",
      fileName: () => "app.js",
    },
  },
});
