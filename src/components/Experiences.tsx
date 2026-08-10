import { apiClient } from "@/lib/api-client";

interface Competence {
  id: number;
  libelle: string;
  type_id: number;
  created_at: Date;
  updated_at: Date;
}

interface ExperienceCompetence {
  experience_id: number;
  competence_id: number;
  competences: Competence;
}

interface Experience {
  id: number;
  entreprise: string;
  poste: string;
  ville: string;
  type: string;
  date_debut: Date | string;
  date_fin: Date | string | null;
  description: string;
  created_at: Date | string;
  updated_at: Date | string;
  experiences_competences: ExperienceCompetence[];
}

function formatDate(date: Date | string | null) {
  if (!date) return "Aujourd'hui";

  // Convertir en Date si c'est une string
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  // Vérifier que c'est une date valide
  if (isNaN(dateObj.getTime())) return "Date invalide";

  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(dateObj);
}

export default async function Experiences() {
  const experiences = await apiClient.getExperiences();

  return (
    <section id="experiences" className="pt-16 pb-16 sm:pb-24 bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-12">
          Expériences professionnelles
        </h2>

        <div className="space-y-8">
          {experiences.map((exp: Experience) => (
            <div
              key={exp.id}
              className="relative pl-8 border-l-2 border-indigo-200"
            >
              <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-indigo-600 border-2 border-white" />

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {exp.poste}
                  </h3>
                  <span className="text-sm text-gray-500">
                    {formatDate(exp.date_debut)} — {formatDate(exp.date_fin)}
                  </span>
                </div>

                <p className="text-sm font-medium text-indigo-600 mb-1">
                  {exp.entreprise}
                  <span className="text-gray-400"> · {exp.ville}</span>
                </p>

                <p className="text-xs uppercase tracking-wide text-gray-400 mb-3">
                  {exp.type}
                </p>

                <p className="text-gray-600 text-sm leading-relaxed mb-4 whitespace-pre-line">
                  {exp.description}
                </p>

                {exp.experiences_competences.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {exp.experiences_competences.map(({ competences: comp }) => (
                      <span
                        key={comp.id}
                        className="px-2.5 py-1 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-full"
                      >
                        {comp.libelle}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {experiences.length === 0 && (
            <p className="text-gray-500 text-center">
              Aucune expérience à afficher pour le moment.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}