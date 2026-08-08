import { prisma } from "@/lib/prisma";

async function getCentresInteret() {
  return prisma.centres_interet.findMany({
    orderBy: { libelle: "asc" },
  });
}

export default async function CentresInteret() {
  const centresInteret = await getCentresInteret();

  if (centresInteret.length === 0) return null;

  return (
    <section id="centres-interet" className="bg-white py-16">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center">
          Centres d'intérêt
        </h2>

        <div className="flex flex-wrap justify-center gap-3">
          {centresInteret.map((centre) => (
            <div
              key={centre.id}
              className="px-5 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-gray-700 font-medium hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
            >
              {centre.libelle}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}