export const revalidate = 0;
import { prisma } from "@/lib/prisma";

async function getContact() {
  return prisma.contact.findFirst();
}

export default async function Footer() {
  const contact = await getContact();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-400 py-10">
      <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row justify-center items-center gap-4">
        <p className="text-sm">
          © {currentYear} {contact?.prenom} {contact?.nom}. Tous droits réservés.
        </p>

        {/* <div className="flex items-center gap-6">
          {contact?.linkedin && (
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors text-sm"
            >
              LinkedIn
            </a>
          )}
          {contact?.github && (
            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors text-sm"
            >
              GitHub
            </a>
          )}
          {contact?.email && (
            <a
              href={`mailto:${contact.email}`}
              className="hover:text-white transition-colors text-sm"
            >
              Contact
            </a>
          )}
        </div> */}
      </div>

      {/* <div className="max-w-5xl mx-auto px-6 mt-6 pt-6 border-t border-gray-800 text-center">
        <p className="text-xs text-gray-500">
          Développé avec Next.js, Prisma & Tailwind CSS
        </p>
      </div> */}
    </footer>
  );
}