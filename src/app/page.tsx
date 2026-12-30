import type { Metadata } from "next";
import Header from "@/components/Header";
import Experiences from "@/components/Experiences";
import ContactCard from "@/components/ContactCard";
import Formations from "@/components/Formations";
import Projets from "@/components/Projets";
import Competences from "@/components/Competences";
import Langues from "@/components/Langues";
import CentresInteret from "@/components/CentresInteret";
import Footer from "@/components/Footer";
import { getContact } from "@/lib/contact";
import { site } from "@/lib/site";

// Le contenu vient de la base : la page est générée à chaque visite.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    locale: "fr_FR",
    url: "/",
    siteName: site.nom,
    title: site.titre,
    description: site.description,
    firstName: "Houssem",
    lastName: "MADANI",
  },
  twitter: { card: "summary_large_image" },
};

export default async function Home() {
  const contact = await getContact();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: site.url,
    inLanguage: "fr",
    mainEntity: {
      "@type": "Person",
      name: site.nom,
      givenName: "Houssem",
      familyName: "MADANI",
      jobTitle: contact?.poste ?? site.poste,
      description: site.description,
      url: site.url,
      sameAs: contact?.linkedin ? [contact.linkedin] : undefined,
      worksFor: { "@type": "Organization", name: "SPE7" },
      knowsAbout: ["PHP", "Symfony", "Laravel", "Python", "Django", "JavaScript", "Vue.js", "React", "DevOps"],
      knowsLanguage: ["fr", "ar", "en", "de"],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main>
        <ContactCard />
        <Experiences />
        <Formations />
        <Projets />
        <Competences />
        <Langues />
        <CentresInteret />
      </main>
      <Footer />
    </>
  );
}
