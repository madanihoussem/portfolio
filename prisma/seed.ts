import "dotenv/config";
import { PrismaClient } from './generated/prisma/client'
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { env } from "prisma/config";

const adapter = new PrismaMariaDb({
  host: env('DB_HOST'),
  port: parseInt(env('DB_PORT')),
  database: env('DB_NAME'),
  user: env('DB_USER'),
  password: env('DB_PASSWORD'),
  connectionLimit: 5,
});
const prisma = new PrismaClient({ adapter });
const now = new Date()

/** Dates are normalized to the first day of the month because the CV only gives month/year. */
const date = (value: string) => new Date(`${value}-01T00:00:00.000Z`)

async function getOrCreateType(libelle: string) {
  return prisma.types_competences.upsert({
    where: { libelle },
    update: {},
    create: { libelle },
  })
}

async function getOrCreateCompetence(libelle: string, typeId: number) {
  const existing = await prisma.competences.findFirst({
    where: { libelle, type_id: typeId },
  })
  return existing ?? prisma.competences.create({
    data: { libelle, type_id: typeId, updated_at: now },
  })
}

async function main() {
  // The CV does not state a date of birth; the schema requires one.
  // Replace this clearly marked placeholder when the real date is available.
  const placeholderDateNaissance = new Date('1998-01-01T00:00:00.000Z')

  const contact = await prisma.contact.upsert({
    where: { email: 'madanihoussem98@gmail.com' },
    update: {
      nom: 'MADANI',
      prenom: 'Houssem',
      date_naissance: placeholderDateNaissance,
      telephone: '+33 6 98 07 42 17',
      permis: null,
      poste: 'Ingénieur Logiciel',
      updated_at: now,
    },
    create: {
      nom: 'MADANI',
      prenom: 'Houssem',
      date_naissance: placeholderDateNaissance,
      telephone: '+33 6 98 07 42 17',
      email: 'madanihoussem98@gmail.com',
      permis: null,
      photo: null,
      poste: 'Ingénieur Logiciel',
      updated_at: now,
    },
  })
  void contact

  const typeNames = ['Langages', 'Frameworks et bibliothèques', 'Web et API', 'Outils et DevOps', 'Méthodes et qualités']
  const types: Record<string, number> = {}
  for (const name of typeNames) types[name] = (await getOrCreateType(name)).id

  const skillGroups: Record<string, string[]> = {
    'Langages': ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'PHP5', 'PHP7', 'PHP8', 'Python 3', 'Bash', 'JSON'],
    'Frameworks et bibliothèques': ['Bootstrap 4/5', 'Tailwind', 'jQuery', 'Yii 1', 'VueJs', 'React', 'Laravel 10', 'Symfony 5', 'Symfony 6', 'Django', 'Twig templating', 'Blade templating', 'Apache Cordova', 'WordPress'],
    'Web et API': ['API RESTful', 'API SOAP', 'API Platform 3', 'Odoo CRM'],
    'Outils et DevOps': ['Git', 'GitLab', 'GitHub', 'BitBucket', 'Docker', 'Jenkins', 'Nginx', 'Node-Exporter', 'Gitea', 'Grafana', 'Grafana-Loki', 'Prometheus', 'MariaDB', 'phpMyAdmin', 'SonarQube', 'Linux', 'macOS', 'Windows'],
    'Méthodes et qualités': ['Conception UML', 'Modélisation', 'Agile', 'Spécifications techniques', 'Autonome', 'Autodidacte', "Esprit d'équipe", 'Communication', 'Collaboration'],
  }
  const skills = new Map<string, number>()
  for (const [group, labels] of Object.entries(skillGroups)) {
    for (const label of labels) skills.set(label, (await getOrCreateCompetence(label, types[group])).id)
  }
  // Exact CV spellings that are useful as aliases in experience/project links.
  const skill = (label: string) => {
    const id = skills.get(label)
    if (!id) throw new Error(`Missing seeded competence: ${label}`)
    return id
  }

  const experienceData = [
    { entreprise: 'SPE7', poste: 'Ingénieur Informatique Junior', ville: 'Paris', type: 'CDI', date_debut: date('2024-04'), date_fin: null, description: 'AMOA et API pour l’assurance. Une équipe de 4 personnes. Environnement Linux. Stack technique : HTML, CSS, Bootstrap 4/5, JavaScript, jQuery, JSON, PHP5, PHP7, Yii 1, VueJs, API RESTful, API SOAP, Git, GitLab, Bash, Python, Django.', links: ['HTML', 'CSS', 'Bootstrap 4/5', 'JavaScript', 'jQuery', 'JSON', 'PHP5', 'PHP7', 'Yii 1', 'VueJs', 'API RESTful', 'API SOAP', 'Git', 'GitLab', 'Bash', 'Python 3', 'Django', 'Linux'] },
    { entreprise: 'Milango.io', poste: 'Développeur PHP Symfony Laravel', ville: 'Paris', type: 'Alternance de 11 mois', date_debut: date('2023-01'), date_fin: date('2023-11'), description: 'Développement des sites e-commerces et des marketplaces. Une équipe de 3 personnes. Environnement macOS. Stack technique : HTML, CSS, Bootstrap 4/5, Tailwind, JavaScript, jQuery, JSON, PHP8, Laravel 10, VueJs, React, Blade templating, API RESTful, Git, BitBucket, Bash.', links: ['HTML', 'CSS', 'Bootstrap 4/5', 'Tailwind', 'JavaScript', 'jQuery', 'JSON', 'PHP8', 'Laravel 10', 'VueJs', 'React', 'Blade templating', 'API RESTful', 'Git', 'BitBucket', 'Bash', 'macOS'] },
    { entreprise: 'Adiate Evolution', poste: 'Développeur PHP Symfony 5', ville: 'Montrouge', type: 'Alternance de 20 mois', date_debut: date('2021-06'), date_fin: date('2023-01'), description: 'Développement des outils de gestion. Une équipe de 3 personnes. Environnement Windows. Stack technique : HTML, CSS, Bootstrap 5, JavaScript, jQuery, JSON, PHP7, Symfony 5, Twig templating, Git, GitHub.', links: ['HTML', 'CSS', 'Bootstrap 4/5', 'JavaScript', 'jQuery', 'JSON', 'PHP7', 'Symfony 5', 'Twig templating', 'Git', 'GitHub', 'Windows'] },
    { entreprise: 'Intercom Technologie', poste: 'Développeur web', ville: 'Rosny Sous Bois', type: 'Alternance de 7 mois', date_debut: date('2020-02'), date_fin: date('2020-08'), description: 'Formation en Python 3 et en Big Data – Data Engineering.', links: ['Python 3'] },
    { entreprise: 'CLOUDCONTROL', poste: 'Développeur Mobile', ville: 'Issy les Moulineaux', type: 'Stage de 2 mois', date_debut: date('2019-06'), date_fin: date('2019-07'), description: 'Développement d’une application mobile. Une équipe de 3 personnes. Environnement Windows. Stack technique : HTML, CSS, JavaScript, jQuery, JSON, Apache Cordova, Odoo CRM.', links: ['HTML', 'CSS', 'JavaScript', 'jQuery', 'JSON', 'Apache Cordova', 'Odoo CRM', 'Windows'] },
    { entreprise: 'ABC Securite SAS', poste: "Technicien d’installation", ville: 'Auxerre', type: 'Stage de 1 mois', date_debut: date('2018-10'), date_fin: date('2018-10'), description: 'Stage de découverte d’entreprise et d’initiation du monde professionnel.', links: [] },
  ]
  for (const item of experienceData) {
    const { links, ...experienceFields } = item
    const experience = await prisma.experiences.create({ data: { ...experienceFields, updated_at: now } })
    for (const label of links) await prisma.experiences_competences.create({ data: { experience_id: experience.id, competence_id: skill(label) } })
  }

  // The CV says Django is ongoing but gives no start date; schema requires one, so use a clearly marked current-year placeholder.
  const formations = [
    ['Mastère Expert Digital Web Spé DevOps', 'Bac + 5', 'Digital School of Paris', 'Vincennes', '2023-10', '2023-10', 'Mastère Expert Digital Web, spécialité DevOps.', 'Diplôme'],
    ['Licence Concepteur Développeur d’Application', 'Bac + 3', 'Elitech University', 'Paris', '2021-10', '2021-10', 'Licence Concepteur Développeur d’Application.', 'Diplôme'],
    ['BTS SIO option SLAM', 'Bac + 2', 'ESIC - Institut Pointcom', 'Montrouge', '2020-06', '2020-06', 'Brevet Technicien Supérieur Services Informatique aux Organisations, option Solutions logicielles et applications métiers.', 'Diplôme'],
    ['Licence Informatique Industrielle', 'Bac + 1', 'ESSTHS', 'Sousse, Tunisie', '2017-09', '2018-06', 'Année universitaire 2017-2018.', 'Diplôme'],
    ['Baccalauréat Scientifique spécialité Mathématiques', 'Baccalauréat', 'Lycée Djerba', 'Tunisie', '2017-06', '2017-06', 'Baccalauréat scientifique, spécialité mathématiques.', 'Diplôme'],
    ['Formation RGPD', 'Certification', 'La CNIL', 'France', '2025-04', '2025-04', 'Atelier RGPD : 4 modules validés sur 5.', 'Certification'],
    ['Spécialisation Django web development', 'Formation', 'University of Michigan', 'En ligne', '2026-01', null, 'Formation en cours ; date de début non indiquée dans le CV (date technique provisoire : 2026-01).', 'Formation'],
    ['Spécialisation Symfony 5 web development', 'Formation', 'SymfonyCasts', 'En ligne', '2020-12', '2020-12', 'Formation.', 'Formation'],
    ['Programming Foundations with JavaScript, HTML and CSS', 'Formation', 'Duke University - Coursera', 'En ligne', '2020-12', '2020-12', 'Formation.', 'Formation'],
    ['Fundamentals of Scalable Data Science', 'Formation', 'IBM', 'En ligne', '2020-11', '2020-11', 'Formation.', 'Formation'],
    ['Spécialisation Programmation Python 3', 'Formation', 'University of Michigan - Coursera', 'En ligne', '2020-09', '2020-09', 'Formation.', 'Formation'],
  ] as const
  for (const [diplome, niveau, ecole, ville, debut, fin, description, type] of formations) {
    await prisma.formations.create({ data: { diplome, niveau, ecole, ville, date_debut: date(debut), date_fin: fin ? date(fin) : null, description, type, updated_at: now } })
  }

  for (const [libelle, niveau] of [['Français', 'Non précisé'], ['Anglais', 'Non précisé'], ['Arabe', 'Non précisé'], ['Allemand', 'Non précisé']]) {
    await prisma.langues.create({ data: { libelle, niveau, type: 'Langue', updated_at: now } })
  }
  for (const libelle of ['Musique', 'Voyage', 'Excursion Touristique']) await prisma.centres_interet.create({ data: { libelle } })

  const projects = [
    { libelle: 'Projet de fin d’étude Master - FuriousDuck & Thé Tip Top', description: 'Mise en place d’un workflow de production DevOps. Équipe de 4 personnes, environnement Linux. Thé Tip Top : HTML, CSS, Tailwind, JavaScript, TypeScript, React, PHP8, Symfony 6, API Platform 3, API RESTful, MariaDB, Git. Workflow FuriousDuck : Docker, Jenkins, Nginx, Node-Exporter, Gitea, Grafana, Grafana-Loki, Prometheus, MariaDB, phpMyAdmin, SonarQube.', links: ['HTML', 'CSS', 'Tailwind', 'JavaScript', 'TypeScript', 'React', 'PHP8', 'Symfony 6', 'API Platform 3', 'API RESTful', 'MariaDB', 'Git', 'Docker', 'Jenkins', 'Nginx', 'Node-Exporter', 'Gitea', 'Grafana', 'Grafana-Loki', 'Prometheus', 'phpMyAdmin', 'SonarQube'] },
    { libelle: 'Projet de fin d’étude Licence professionnel - Ease & Car', description: 'Développement des outils de gestion. Équipe de 3 personnes, environnement Windows. Stack technique : HTML, CSS, Bootstrap 5, JavaScript, jQuery, JSON, PHP7, Symfony 5, Twig templating, Git, GitHub.', links: ['HTML', 'CSS', 'Bootstrap 4/5', 'JavaScript', 'jQuery', 'JSON', 'PHP7', 'Symfony 5', 'Twig templating', 'Git', 'GitHub', 'Windows'] },
    { libelle: 'Projet personnel : Portail de devis - WordPress', description: 'Développement des outils de gestion de devis. Stack technique : HTML, CSS, WordPress.', links: ['HTML', 'CSS', 'WordPress'] },
  ]
  for (const item of projects) {
    const project = await prisma.projets.create({ data: { libelle: item.libelle, description: item.description, updated_at: now } })
    for (const label of item.links) await prisma.projets_competences.create({ data: { projet_id: project.id, competence_id: skill(label) } })
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
