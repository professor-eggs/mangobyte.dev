import { defineConfig } from "vite";
import { DevToolsVite } from "@effect/ui-devtools/node";

export default defineConfig(({ command }) => ({
  plugins: command === "serve" ? [DevToolsVite.plugin()] : [],
}));
