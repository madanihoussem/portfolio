# Mise en ligne

Chaque fusion sur `main` teste le site, puis l'installe sur le serveur. Si la nouvelle version ne démarre pas, l'ancienne est remise.

## La première fois

1. Sur votre Mac, préparez le serveur. Le site en ligne ne change pas :

   ```bash
   sh deploy/installer.sh
   ```

2. Fusionnez la pull request.

Relancez cette commande après une modification de `deploy/`, du PDF du CV ou des réglages SMTP du `.env` local. Les deux derniers demandent ensuite `sudo systemctl restart portfolio` sur le serveur.

## Ensuite, sur le serveur

- `sudo portfolio` affiche toutes les commandes : `etat`, `contenu`, `sauvegarder`, `restaurer`, `version-precedente`.
- **Modifier le CV :** changez `prisma/seed.ts`, fusionnez, puis lancez `sudo portfolio contenu`. Une mise en ligne seule ne remplace jamais le contenu.
- **Ajouter une colonne :** créez une migration dans `prisma/migrations`. Elle est appliquée à la mise en ligne, après une sauvegarde de la base.
- Journaux : `sudo journalctl -u portfolio` (site) et `sudo journalctl -u portfolio-activer` (mises en ligne).

| Emplacement | Contenu |
| --- | --- |
| `/opt/portfolio` | les 4 dernières versions du site, avec leur propre Node |
| `/etc/portfolio` | réglages, mots de passe et PDF du CV |
| `/var/backups/portfolio` | les 20 dernières sauvegardes de la base |
| `/var/www/madanihoussem.fr` | ancien site, gardé tel quel |
