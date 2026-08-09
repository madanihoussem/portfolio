export const revalidate = 0;
import { prisma } from "@/lib/prisma";

async function getTypesCompetences() {
  return prisma.types_competences.findMany({
    include: {
      competences: {
        orderBy: { libelle: "asc" },
      },
    },
    orderBy: { libelle: "asc" },
  });
}

export default async function Competences() {
  const typesCompetences = await getTypesCompetences();

  const typesAvecCompetences = typesCompetences.filter(
    (type) => type.competences.length > 0
  );

  if (typesAvecCompetences.length === 0) return null;

  return (
    <section id="competences" className="pt-16 pb-16 sm:pb-24 bg-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-10">
          Compétences
        </h2>

        <div className="grid sm:grid-cols-2 gap-6">
          {typesAvecCompetences.map((type) => (
            <div
              key={type.id}
              className="bg-gray-50 rounded-2xl p-6 border border-gray-100"
            >
              <h3 className="text-base font-semibold text-gray-900 mb-4">
                {type.libelle}
              </h3>

              <div className="flex flex-wrap gap-2">
                {type.competences.map((competence) => (
                  <span
                    key={competence.id}
                    className="px-3 py-1 text-xs font-medium bg-white text-indigo-600 rounded-full border border-indigo-100"
                  >
                    {competence.libelle}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}