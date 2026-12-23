import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Host/port are set in the package.json scripts (10.10.12.165:5173)
export default defineConfig({
  plugins: [react()],
});
