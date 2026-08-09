export const revalidate = 0;
import { prisma } from "@/lib/prisma";

async function getProjets() {
  return prisma.projets.findMany({
    orderBy: { created_at: "desc" },
    include: {
      projets_competences: {
        include: {
          competences: {
            include: {
              types_competences: true,
            },
          },
        },
      },
    },
  });
}

export default async function Projets() {
  const projets = await getProjets();

  if (projets.length === 0) return null;

  return (
    <section id="projets" className="pt-16 pb-16 sm:pb-24 bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-10">
          Projets
        </h2>

        <div className="flex flex-col gap-6">
          {projets.map((projet) => (
            <div
              key={projet.id}
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {projet.libelle}
              </h3>

              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                {projet.description}
              </p>

              {projet.projets_competences.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {projet.projets_competences.map(({ competences }) => (
                    <span
                      key={competences.id}
                      title={competences.types_competences.libelle}
                      className="px-3 py-1 text-xs font-medium bg-indigo-50 text-indigo-600 rounded-full"
                    >
                      {competences.libelle}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}