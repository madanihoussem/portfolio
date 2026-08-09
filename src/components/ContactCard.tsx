export const revalidate = 0;
import { prisma } from "@/lib/prisma";

async function getContact() {
  return prisma.contact.findFirst();
}

function calculateAge(birthDate: Date) {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export default async function ContactCard() {
  const contact = await getContact();

  if (!contact) return null;

  const age = calculateAge(contact.date_naissance);

  return (
    <section id="contact" className="pt-10 pb-16 sm:pt-10 sm:pb-16 bg-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8">
          {/* Nom + poste */}
          <div className="flex items-center gap-5">
          {/* Photo - à activer plus tard, remplace le champ contact.photo par l'URL réelle */}
          {/* <img
            src={contact.photo ?? "https://media.licdn.com/dms/image/v2/D4E03AQFH9LEIq_vwTg/profile-displayphoto-shrink_100_100/profile-displayphoto-shrink_100_100/0/1698594157884?e=1787788800&v=beta&t=D2HjSPvGrba64AQb71Dd_ul2-3Dobdfr8b9-FDSik6c"}
            alt={`${contact.prenom} ${contact.nom}`}
            className="h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover shrink-0"
          /> */}

          <div>
            {/* <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wide mb-2">
            Portfolio
            </p> */}
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            {contact.prenom} {contact.nom}
            </h1>
            <p className="text-gray-500 text-lg mt-1">{contact.poste}</p>
          </div>
          </div>
          {/* Nom + poste /}
          <div>
            {/* Photo - à activer plus tard
            <img
              src={contact.photo ?? "/default-avatar.png"}
              alt={`${contact.prenom} ${contact.nom}`}
              className="h-16 w-16 rounded-full object-cover mb-4"
            />
            * /}
            <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wide mb-2">
              Portfolio
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              {contact.prenom} {contact.nom}
            </h1>
            <p className="text-gray-500 text-lg mt-1">{contact.poste}</p>
          </div>*/}

          {/* CTA */}
          {/* <a
            href={`mailto:${contact.email}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-full hover:bg-indigo-700 transition-colors shrink-0"
          >
            Me contacter
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a> */}
        </div>

        {/* Ligne d'infos compacte */}
        <div className="flex flex-wrap gap-x-8 gap-y-3 mt-8 pt-6 border-t border-gray-100">
          <InfoItem
            value={contact.email}
            href={`mailto:${contact.email}`}
            icon={
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            }
          />

          <InfoItem
            value={contact.telephone}
            href={`tel:${contact.telephone}`}
            icon={
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
              />
            }
          />

          <InfoItem
            value={`Toute la France`}
            icon={
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  stroke="currentColor"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  stroke="currentColor"
                />
              </svg>
            }
          />

          {contact.permis && (
            <InfoItem
              value={`Permis ${contact.permis}`}
              icon={
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}

function InfoItem({
  value,
  href,
  icon,
}: {
  value: string;
  href?: string;
  icon: React.ReactNode;
}) {
  const content = (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4 text-indigo-500"
      >
        {icon}
      </svg>
      <span>{value}</span>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="hover:text-indigo-600 transition-colors">
        {content}
      </a>
    );
  }

  return content;
}