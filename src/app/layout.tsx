import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Experiences from "@/components/Experiences";
import ContactCard from "@/components/ContactCard";
import Formations from "@/components/Formations";
import Projets from "@/components/Projets";
import Competences from "@/components/Competences";
import Langues from "@/components/Langues";
import CentresInteret from "@/components/CentresInteret";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "MADANI Houssem - Portfolio",
  description: "Portfolio d'Houssem MADANI, Ingénieur Logiciel",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <Header />
        <ContactCard />
        <Experiences />
        <Formations />
        <Projets />
        <Competences />
        <Langues />
        <CentresInteret />
        <Footer />
        {/* <main>{children}</main> */}
      </body>
    </html>
  );
}