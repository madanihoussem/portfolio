import "dotenv/config";
import { createHash, randomUUID } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import mariadb from "mariadb";

/**
 * Applique les migrations manquantes, comme « prisma migrate deploy » et avec la même table de suivi.
 * Le serveur n'a pas la commande prisma : cet outil est livré avec le site (scripts/livrer.mjs).
 */
const DOSSIER = path.join(process.cwd(), "prisma", "migrations");

async function main() {
  const base = await mariadb.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    await base.query(`CREATE TABLE IF NOT EXISTS _prisma_migrations (
      id VARCHAR(36) PRIMARY KEY NOT NULL,
      checksum VARCHAR(64) NOT NULL,
      finished_at DATETIME(3),
      migration_name VARCHAR(255) NOT NULL,
      logs TEXT,
      rolled_back_at DATETIME(3),
      started_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      applied_steps_count INTEGER UNSIGNED NOT NULL DEFAULT 0
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);

    const suivi: { migration_name: string; finished_at: Date | null }[] =
      await base.query(
        "SELECT migration_name, finished_at FROM _prisma_migrations WHERE rolled_back_at IS NULL"
      );
    const interrompue = suivi.find((m) => !m.finished_at);
    if (interrompue) {
      throw new Error(`Migration interrompue, à vérifier à la main : ${interrompue.migration_name}`);
    }
    const faites = new Set(suivi.map((m) => m.migration_name));

    const manquantes = readdirSync(DOSSIER)
      .filter((nom) => existsSync(path.join(DOSSIER, nom, "migration.sql")))
      .filter((nom) => !faites.has(nom))
      .sort();

    for (const nom of manquantes) {
      const sql = readFileSync(path.join(DOSSIER, nom, "migration.sql"), "utf8");
      const id = randomUUID();
      await base.query(
        "INSERT INTO _prisma_migrations (id, checksum, migration_name) VALUES (?, ?, ?)",
        [id, createHash("sha256").update(sql).digest("hex"), nom]
      );
      await base.query(sql);
      await base.query(
        "UPDATE _prisma_migrations SET finished_at = CURRENT_TIMESTAMP(3), applied_steps_count = 1 WHERE id = ?",
        [id]
      );
      console.log(`Migration appliquée : ${nom}`);
    }
    if (manquantes.length === 0) console.log("Base déjà à jour.");
  } finally {
    await base.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
