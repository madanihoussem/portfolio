// Rassemble le site construit et tout ce qu'il lui faut sur le serveur dans livraison.tar.gz.
// À lancer sous Linux, après « npm run build » : contient Node et des fichiers propres au système.
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, cpSync } from "node:fs";
import { build } from "esbuild";

if (process.platform !== "linux") {
  throw new Error("La livraison se prépare sous Linux (GitHub Actions).");
}

const cible = ".next/standalone";
cpSync(".next/static", `${cible}/.next/static`, { recursive: true });
cpSync("public", `${cible}/public`, { recursive: true });

// Outils utilisables sans npm sur le serveur : mise à jour de la base et contenu du CV.
await build({
  entryPoints: { contenu: "prisma/seed.ts", migrer: "prisma/migrer.ts" },
  outdir: `${cible}/outils`,
  outExtension: { ".js": ".mjs" },
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  // Certaines bibliothèques utilisent encore require().
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
  logLevel: "warning",
});

cpSync("prisma/migrations", `${cible}/prisma/migrations`, { recursive: true });

copyFileSync(process.execPath, `${cible}/node`);
chmodSync(`${cible}/node`, 0o755);

const { status } = spawnSync("tar", ["-czf", "livraison.tar.gz", "-C", cible, "."], { stdio: "inherit" });
if (status !== 0) throw new Error("Archive non créée.");
