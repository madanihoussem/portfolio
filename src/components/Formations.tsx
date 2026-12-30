export const revalidate = 0;
import { prisma } from "@/lib/prisma";

async function getFormations() {
  return prisma.formations.findMany({
    orderBy: { date_debut: "desc" },
  });
}

/** Années seulement, comme sur le CV, ou mois et année si tout tient sur un seul mois. */
function formatPeriode(debut: Date, fin: Date | null) {
  const anneeDebut = debut.getUTCFullYear();
  if (!fin) return `Depuis ${anneeDebut}`;
  if (debut.getTime() === fin.getTime()) {
    return new Intl.DateTimeFormat("fr-FR", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(debut);
  }
  const anneeFin = fin.getUTCFullYear();
  return anneeDebut === anneeFin
    ? `${anneeDebut}`
    : `${anneeDebut} – ${anneeFin}`;
}

type Formation = Awaited<ReturnType<typeof getFormations>>[number];

export default async function Formations() {
  const formations = await getFormations();

  if (formations.length === 0) return null;

  const certifications = formations.filter((f) => f.type === "Certification");
  const diplomes = formations.filter((f) => f.type !== "Certification");

  return (
    <section id="formations" className="pt-16 pb-16 sm:pb-24 bg-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-16">
        <Timeline titre="Formations" formations={diplomes} />
        <Timeline titre="Certifications" formations={certifications} />
      </div>
    </section>
  );
}

function Timeline({
  titre,
  formations,
}: {
  titre: string;
  formations: Formation[];
}) {
  if (formations.length === 0) return null;

  return (
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-10">
        {titre}
      </h2>

      <div className="relative">
        {/* Ligne verticale */}
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gray-200" />

        <div className="space-y-10">
          {formations.map((formation) => (
            <div key={formation.id} className="relative pl-8">
              {/* Point sur la timeline */}
              <div className="absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full bg-indigo-600 ring-4 ring-indigo-100" />

              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 mb-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {formation.diplome}
                </h3>
                <span className="text-sm text-gray-500 shrink-0">
                  {formatPeriode(formation.date_debut, formation.date_fin)}
                </span>
              </div>

              <p className="text-indigo-600 font-medium text-sm mb-1">
                {formation.ecole}
                {formation.ville && (
                  <span className="text-gray-400"> · {formation.ville}</span>
                )}
              </p>

              {formation.niveau && (
                <p className="text-xs text-gray-500 mb-2">
                  {formation.niveau}
                </p>
              )}

              {formation.description && (
                <p className="text-gray-600 text-sm leading-relaxed">
                  {formation.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
