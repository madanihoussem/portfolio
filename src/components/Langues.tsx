export const revalidate = 0;
import { prisma } from "@/lib/prisma";

async function getLangues() {
  return prisma.langues.findMany({
    orderBy: { id: "asc" },
  });
}

// Mappe le niveau texte vers un score visuel (0 à 5)
function niveauToScore(niveau: string): number {
  const map: Record<string, number> = {
    "langue maternelle": 5,
    "natif": 5,
    "native": 5,
    "courant": 5,
    "bilingue": 5,
    "c2": 5,
    "c1": 4,
    "avancé": 4,
    "b2": 3,
    "intermédiaire": 3,
    "b1": 3,
    "a2": 2,
    "débutant": 2,
    "notions (a2)": 2,
    "notions": 1,
    "a1": 1,
  };
  return map[niveau.toLowerCase().trim()] ?? 3;
}

export default async function Langues() {
  const langues = await getLangues();

  if (langues.length === 0) return null;

  const groupes = langues.reduce((acc, langue) => {
    if (!acc[langue.type]) acc[langue.type] = [];
    acc[langue.type].push(langue);
    return acc;
  }, {} as Record<string, typeof langues>);

  // Trie chaque groupe par niveau décroissant (le plus fort niveau en premier)
  Object.keys(groupes).forEach((type) => {
    groupes[type].sort(
      (a, b) => niveauToScore(b.niveau) - niveauToScore(a.niveau)
    );
  });

  return (
    <section id="langues" className="pt-16 pb-16 sm:pb-24 bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-10">
          Langues
        </h2>

        <div className="space-y-10">
          {Object.entries(groupes).map(([type, languesDuType]) => (
            <div key={type}>
              {Object.keys(groupes).length > 1 && (
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">
                  {type}
                </h3>
              )}

              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
                {languesDuType.map((langue) => {
                  const score = niveauToScore(langue.niveau);

                  return (
                    <div key={langue.id} className="group">
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-sm font-semibold text-gray-900">
                          {langue.libelle}
                        </span>
                        <span className="text-xs font-medium text-indigo-600">
                          {langue.niveau}
                        </span>
                      </div>

                      <div className="flex gap-1.5 w-full">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className={`h-1.5 min-h-[6px] flex-1 rounded-full transition-colors ${
                              i <= score ? "bg-indigo-600" : "bg-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}