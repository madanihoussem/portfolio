export const revalidate = 0;
import { prisma } from "@/lib/prisma";
import {
  Camera,
  Book,
  Plane,
  Gamepad2,
  Dumbbell,
  Palette,
  Film,
  Utensils,
  Bike,
  Mountain,
  Trophy,
  Code,
  Guitar,
  Tv,
  Heart,
  PenTool,
  Car,
  ChefHat,
  Puzzle,
  type LucideIcon,
} from "lucide-react";

// Mapping mots-clés (en minuscule, sans accents) -> icône
const iconMap: { keywords: string[]; icon: LucideIcon }[] = [
  { keywords: ["musique", "guitare", "piano", "chant"], icon: Guitar },
  { keywords: ["photo", "photographie"], icon: Camera },
  { keywords: ["lecture", "livre", "roman"], icon: Book },
  { keywords: ["voyage", "voyages"], icon: Plane },
  { keywords: ["jeu", "jeux", "gaming", "video"], icon: Gamepad2 },
  { keywords: ["sport", "musculation", "fitness", "gym"], icon: Dumbbell },
  { keywords: ["dessin", "peinture", "art"], icon: Palette },
  { keywords: ["cinema", "film", "series", "serie"], icon: Film },
  { keywords: ["cuisine", "gastronomie", "patisserie"], icon: ChefHat },
  { keywords: ["velo", "cyclisme"], icon: Bike },
  { keywords: ["randonnee", "excursion", "montagne", "escalade"], icon: Mountain },
  { keywords: ["competition", "tournoi", "esport"], icon: Trophy },
  { keywords: ["code", "programmation", "informatique", "tech"], icon: Code },
  { keywords: ["tv", "television"], icon: Tv },
  { keywords: ["benevolat", "association", "associative", "solidarite"], icon: Heart },
  { keywords: ["ecriture", "blog", "redaction"], icon: PenTool },
  { keywords: ["voiture", "automobile", "mecanique"], icon: Car },
  { keywords: ["puzzle", "enigme", "echecs", "jeux de societe"], icon: Puzzle },
  { keywords: ["restaurant", "manger", "food"], icon: Utensils },
];

function normalize(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getIconForLibelle(libelle: string): LucideIcon | null {
  const normalized = normalize(libelle);
  for (const entry of iconMap) {
    if (entry.keywords.some((kw) => normalized.includes(kw))) {
      return entry.icon;
    }
  }
  return null;
}

async function getCentresInteret() {
  return prisma.centres_interet.findMany({
    orderBy: { id: "asc" },
  });
}

export default async function CentresInteret() {
  const centresInteret = await getCentresInteret();

  if (centresInteret.length === 0) return null;

  return (
    <section id="centres-interet" className="bg-white py-16">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center">
          Centres d’intérêt
        </h2>

        <div className="flex flex-wrap justify-center gap-3">
          {centresInteret.map((centre) => {
            const Icon = getIconForLibelle(centre.libelle);

            return (
              <div
                key={centre.id}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-gray-700 font-medium hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
              >
                {Icon && <Icon className="w-4 h-4" />}
                <span>{centre.libelle}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}