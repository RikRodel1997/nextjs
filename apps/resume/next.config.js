import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {(phase: string) => import('next').NextConfig} */
const nextConfig = (phase) => ({
  output: "export", // Outputs a Single-Page Application (SPA).
  distDir: "./dist", // Changes the build output directory to `./dist/`.
  // Static exports only allow GET route handlers, so the POST save route (route.dev.ts) is dev-only.
  pageExtensions:
    phase === PHASE_DEVELOPMENT_SERVER
      ? ["dev.ts", "tsx", "ts", "jsx", "js"]
      : ["tsx", "ts", "jsx", "js"],
});

export default nextConfig;
