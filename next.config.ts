import type { NextConfig } from "next";
import { dirname } from "path";
import { fileURLToPath } from "url";

// Ensure Turbopack treats this directory as the app root (this repo contains
// another lockfile at the monorepo root).
const configDir = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: configDir,
  },
};

export default nextConfig;
