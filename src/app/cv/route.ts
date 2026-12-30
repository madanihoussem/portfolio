import { resolveMx } from "node:dns/promises";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { after, type NextRequest } from "next/server";
import { notifierTelechargementCv } from "@/lib/mailer";

// Hors de git, car le dépôt est public. Sur le serveur, CV_FICHIER indique son emplacement.
const FICHIER =
  process.env.CV_FICHIER ??
  path.join(/* turbopackIgnore: true */ process.cwd(), "private", "cv-houssem-madani.pdf");
const EMAIL = /^[^\s@<>",;:()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

const HEURE = 60 * 60 * 1000;
const MAX_PAR_IP = 5;
/** Évite qu'une attaque répartie sur plusieurs IP remplisse la boîte mail. */
const MAX_TOTAL = 60;
/** Gardé en mémoire : remis à zéro au redémarrage du serveur. */
let demandes: { ip: string | null; date: number }[] = [];

function erreur(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** Dernière adresse ajoutée par nginx ; null si nginx ne la transmet pas. */
function ipVisiteur(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  if (!ip || ip === "::1" || ip.endsWith("127.0.0.1")) return null;
  return ip;
}

function limiteAtteinte(ip: string | null) {
  const maintenant = Date.now();
  demandes = demandes.filter((d) => maintenant - d.date < HEURE);
  if (demandes.length >= MAX_TOTAL) return true;
  if (ip && demandes.filter((d) => d.ip === ip).length >= MAX_PAR_IP) return true;
  demandes.push({ ip, date: maintenant });
  return false;
}

async function domaineExiste(email: string) {
  try {
    await resolveMx(email.split("@")[1]);
    return true;
  } catch (error) {
    // Seul un domaine inexistant est refusé, pas une panne DNS passagère.
    return (error as NodeJS.ErrnoException).code !== "ENOTFOUND";
  }
}

export async function POST(request: NextRequest) {
  // Les navigateurs envoient cet en-tête, pas les scripts simples.
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return erreur("Demande refusée.", 403);
  }

  const corps = await request.json().catch(() => null);
  const email = typeof corps?.email === "string" ? corps.email.trim() : "";

  // Champ invisible : seul un bot le remplit.
  if (corps?.site_web) return erreur("Demande refusée.", 403);

  if (email.length > 254 || !EMAIL.test(email)) {
    return erreur("Cette adresse e-mail n’est pas valide.", 400);
  }
  if (limiteAtteinte(ipVisiteur(request))) {
    return erreur("Trop de demandes. Réessayez dans une heure.", 429);
  }
  if (!(await domaineExiste(email))) {
    return erreur("Le domaine de cette adresse e-mail n’existe pas.", 400);
  }

  const pdf = await readFile(/* turbopackIgnore: true */ FICHIER);

  // Envoi après la réponse : une panne mail ne bloque pas le téléchargement.
  after(() =>
    notifierTelechargementCv(email).catch((error) =>
      console.error("Notification de téléchargement du CV non envoyée :", error)
    )
  );

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="cv-houssem-madani.pdf"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
