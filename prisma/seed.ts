import "dotenv/config";
import { PrismaClient } from './generated/prisma/client'
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectionLimit: 5,
});
const prisma = new PrismaClient({ adapter });
const now = new Date()

/** Le CV ne donne que le mois ou l'année : les dates sont ramenées au premier jour du mois. */
const date = (value: string) => new Date(`${value}-01T00:00:00.000Z`)

const contact = {
  nom: 'MADANI',
  prenom: 'Houssem',
  telephone: '+33 6 98 07 42 17',
  permis: 'B',
  poste: 'Développeur Full Stack PHP / Python',
  localisation: 'Juvisy-sur-Orge (91), mobile sur toute la France',
  linkedin: 'https://www.linkedin.com/in/madani-houssem',
}

const competences: Record<string, string[]> = {
  'Back-end': ['PHP', 'Symfony', 'Laravel', 'Yii', 'Python', 'Django', 'API Platform', 'API REST'],
  'Front-end': ['JavaScript', 'TypeScript', 'Vue.js', 'React', 'Angular', 'jQuery', 'Twig', 'Tailwind', 'HTML/CSS'],
  'Données': ['MariaDB / MySQL', 'Conception et optimisation de schémas'],
  'DevOps': ['Linux (Debian, Ubuntu)', 'Docker', 'Ansible', 'Jenkins', 'Git', 'GitLab', 'Shell'],
  'IA': ['Claude Code', 'ChatGPT', 'LLM local'],
  'Méthodes': ['Agile / Scrum', 'PHPUnit', 'Figma', 'Redmine'],
}

/** Dans une description, chaque ligne qui commence par « - » est affichée comme une puce. */
const experiences = [
  {
    entreprise: 'SPE7', poste: 'Ingénieur Logiciel', ville: 'Villebon-sur-Yvette', type: 'CDI',
    debut: '2024-04', fin: null,
    description: [
      'Éditeur de logiciels pour l’assurance emprunteur',
      '- Migration des serveurs recette et production d’un client majeur (10 à 15 environnements chacun) : PHP 5 vers Ubuntu / PHP 7.4',
      '- Intégration de l’API ORIAS : vérification automatique des courtiers et intermédiaires en assurance',
      '- Évolution du module Avenants (modifications administratives des contrats signés)',
      '- Mise en place de Redmine, refonte des schémas MariaDB, déploiement Ansible (Yii 1.1, Vue.js, Django)',
      '- Rédaction de la documentation technique et tests de non-régression avant mise en production',
    ],
    links: ['PHP', 'Yii', 'Python', 'Django', 'API REST', 'JavaScript', 'Vue.js', 'jQuery', 'HTML/CSS', 'MariaDB / MySQL', 'Linux (Debian, Ubuntu)', 'Ansible', 'Git', 'GitLab', 'Shell', 'Redmine'],
  },
  {
    entreprise: 'Milango.io', poste: 'Développeur Full Stack', ville: 'Paris', type: 'Alternance',
    debut: '2023-01', fin: '2023-11',
    description: [
      'Agence e-commerce',
      '- Migration d’une marketplace de Symfony 3 vers Laravel 10, jusqu’à la mise en production',
      '- Déploiement d’une dizaine de sites e-commerce pour des producteurs agricoles locaux (VPS)',
      '- Développement front-end React.js, maintenance, automatisation Shell sous Debian',
    ],
    links: ['PHP', 'Symfony', 'Laravel', 'API REST', 'JavaScript', 'React', 'Vue.js', 'jQuery', 'Tailwind', 'HTML/CSS', 'Linux (Debian, Ubuntu)', 'Git', 'Shell'],
  },
  {
    entreprise: 'Adiate Evolution', poste: 'Développeur Full Stack', ville: 'Montrouge', type: 'Alternance',
    debut: '2021-06', fin: '2023-01',
    description: [
      'Transport de personnes à mobilité réduite',
      '- Lancement d’Ease&Car, location B2B de la flotte en période creuse : site et back-office complet (parc, clients, devis, contrats, facturation)',
      '- Cahiers des charges, maquettes, Symfony 5, Twig, jQuery, tests PHPUnit, optimisation des performances',
    ],
    links: ['PHP', 'Symfony', 'JavaScript', 'jQuery', 'Twig', 'HTML/CSS', 'Git', 'PHPUnit'],
  },
  {
    entreprise: 'Intercom Technologie', poste: 'Technicien Réseau', ville: 'Rosny-sous-Bois', type: 'Alternance',
    debut: '2020-02', fin: '2020-08',
    description: ['Étude de marché fibre optique'],
    links: [],
  },
  {
    entreprise: 'CloudControl', poste: 'Développeur Mobile', ville: 'Issy-les-Moulineaux', type: 'Stage',
    debut: '2019-06', fin: '2019-07',
    description: ['Application hybride Apache Cordova'],
    links: ['JavaScript', 'jQuery', 'HTML/CSS'],
  },
  {
    entreprise: 'ABC Sécurité SAS', poste: 'Technicien d’installation', ville: 'Auxerre', type: 'Stage',
    debut: '2018-10', fin: '2018-10',
    description: ['Stage de découverte d’entreprise et d’initiation au monde professionnel.'],
    links: [],
  },
]

const formations = [
  { diplome: 'Master Expert Digital', niveau: 'Bac + 5', ecole: 'Digital School of Paris', ville: 'Vincennes', debut: '2021-10', fin: '2023-10', description: '', type: 'Diplôme' },
  { diplome: 'Licence Pro Concepteur Développeur d’Applications', niveau: 'Bac + 3', ecole: 'Elitech', ville: 'Paris', debut: '2020-10', fin: '2021-10', description: '', type: 'Diplôme' },
  { diplome: 'BTS SIO, option SLAM', niveau: 'Bac + 2', ecole: 'ESIC / Elitech', ville: 'Montrouge', debut: '2018-09', fin: '2020-06', description: '', type: 'Diplôme' },
  { diplome: 'Licence Informatique Industrielle', niveau: 'Bac + 1', ecole: 'ESSTHS', ville: 'Sousse, Tunisie', debut: '2017-09', fin: '2018-06', description: '', type: 'Diplôme' },
  { diplome: 'Baccalauréat Mathématiques (éq. Bac S)', niveau: 'Baccalauréat', ecole: 'Lycée Djerba', ville: 'Tunisie', debut: '2017-06', fin: '2017-06', description: '', type: 'Diplôme' },
  { diplome: 'Formation RGPD', niveau: '', ecole: 'La CNIL', ville: '', debut: '2025-04', fin: '2025-04', description: 'Atelier RGPD : 4 modules validés sur 5.', type: 'Certification' },
  { diplome: 'Django (2 cours), Python (4 cours)', niveau: '', ecole: 'University of Michigan', ville: '', debut: '2020-09', fin: '2024-05', description: '', type: 'Certification' },
  { diplome: '16 certifications Symfony 5 et API Platform', niveau: '', ecole: 'SymfonyCasts', ville: '', debut: '2022-01', fin: '2023-12', description: '', type: 'Certification' },
  { diplome: 'JavaScript, Java, Azure DevOps', niveau: '', ecole: 'Duke University, OpenClassrooms et autres', ville: '', debut: '2020-01', fin: '2021-12', description: '', type: 'Certification' },
  { diplome: 'Scalable Data Science', niveau: '', ecole: 'IBM', ville: '', debut: '2020-11', fin: '2020-11', description: '', type: 'Certification' },
  { diplome: 'Ansible : automatiser la gestion des serveurs', niveau: '', ecole: 'Formation continue, SPE7', ville: '', debut: '2026-02', fin: '2026-02', description: '', type: 'Certification' },
]

const langues = [
  ['Français', 'Bilingue'],
  ['Arabe', 'Langue maternelle'],
  ['Anglais', 'Courant'],
  ['Allemand', 'Notions (A2)'],
]

const centresInteret = ['Vie associative', 'Musique', 'Voyages', 'Excursions touristiques']

const projets = [
  {
    libelle: 'Outil de gestion interne · Association ADAB',
    description: 'Conception et mise en place de l’application de gestion de l’association : bénévoles, candidatures et suivi de situation des étudiants, dons, versement des bourses, présences et délivrance des attestations de bourse.',
    links: [],
  },
  {
    libelle: 'FuriousDuck & Thé Tip Top · Projet de fin d’études Master',
    description: 'Workflow DevOps complet pour développer et livrer une application web, avec SonarQube et Grafana.',
    links: ['Docker', 'Jenkins', 'React', 'TypeScript', 'Symfony'],
  },
  {
    libelle: 'Site vitrine d’entreprise · Projet personnel',
    description: 'Site en production, développé en Angular avec un LLM local intégré à VS Code.',
    links: ['Angular', 'LLM local'],
  },
]

/**
 * Remplace tout le contenu du CV en base par les données ci-dessus.
 * Tout se fait dans une transaction : en cas d'erreur, l'ancien contenu est conservé.
 */
async function main() {
  await prisma.$transaction(async (tx) => {
    // La date de naissance et la photo déjà en base ne sont pas modifiées.
    await tx.contact.upsert({
      where: { email: 'madanihoussem98@gmail.com' },
      update: { ...contact, updated_at: now },
      create: {
        ...contact,
        email: 'madanihoussem98@gmail.com',
        // Le CV n'indique pas la date de naissance, mais le schéma l'exige : valeur provisoire.
        date_naissance: new Date('1998-01-01T00:00:00.000Z'),
        updated_at: now,
      },
    })

    // Les tables de liaison sont vidées par la suppression en cascade.
    await tx.experiences.deleteMany()
    await tx.projets.deleteMany()
    await tx.competences.deleteMany()
    await tx.types_competences.deleteMany()
    await tx.formations.deleteMany()
    await tx.langues.deleteMany()
    await tx.centres_interet.deleteMany()

    const ids = new Map<string, number>()
    for (const [type, libelles] of Object.entries(competences)) {
      const { id: type_id } = await tx.types_competences.create({ data: { libelle: type } })
      for (const libelle of libelles) {
        ids.set(libelle, (await tx.competences.create({ data: { libelle, type_id, updated_at: now } })).id)
      }
    }
    const lier = (libelles: string[]) => ({
      create: libelles.map((libelle) => {
        const competence_id = ids.get(libelle)
        if (!competence_id) throw new Error(`Compétence absente de la liste : ${libelle}`)
        return { competence_id }
      }),
    })

    for (const { debut, fin, description, links, ...champs } of experiences) {
      await tx.experiences.create({
        data: {
          ...champs,
          date_debut: date(debut),
          date_fin: fin ? date(fin) : null,
          description: description.join('\n'),
          updated_at: now,
          experiences_competences: lier(links),
        },
      })
    }

    for (const { debut, fin, ...champs } of formations) {
      await tx.formations.create({
        data: { ...champs, date_debut: date(debut), date_fin: date(fin), updated_at: now },
      })
    }

    for (const [libelle, niveau] of langues) {
      await tx.langues.create({ data: { libelle, niveau, type: 'Langue', updated_at: now } })
    }

    for (const libelle of centresInteret) await tx.centres_interet.create({ data: { libelle } })

    // Le site trie les projets du plus récent au plus ancien : on décale les dates pour garder l'ordre du CV.
    for (const [index, { links, ...champs }] of projets.entries()) {
      await tx.projets.create({
        data: {
          ...champs,
          created_at: new Date(now.getTime() - index * 1000),
          updated_at: now,
          projets_competences: lier(links),
        },
      })
    }
  }, { timeout: 30_000 })
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
