import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Version autonome, livrée au serveur par GitHub Actions (deploy/README.md).
  output: "standalone",
  // Écrite dans la page pour vérifier quelle version est en ligne.
  env: { SITE_VERSION: process.env.SITE_VERSION ?? "local" },
  poweredByHeader: false,
  reactCompiler: true,
};

export default nextConfig;
