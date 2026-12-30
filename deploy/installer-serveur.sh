#!/bin/sh
# Prépare le serveur, sans changer le site en ligne. Lancé par deploy/installer.sh.
# Peut être relancé : les réglages et la base sont conservés.
set -eu
umask 022
cd "$(dirname "$0")"

[ "$(id -u)" = 0 ] || { echo "Lancez ce script avec sudo." >&2; exit 1; }
fail() { echo "ÉCHEC : $1" >&2; exit 1; }
for tool in docker rsync rrsync curl flock systemctl systemd-run; do
  command -v $tool >/dev/null || fail "$tool est introuvable"
done
OLD=/var/www/madanihoussem.fr/.env
[ -s /etc/portfolio/env ] || [ -s $OLD ] || fail "$OLD est introuvable"

echo "1/4 Comptes et dossiers"
id portfolio >/dev/null 2>&1 || useradd --system --user-group --home-dir /opt/portfolio --no-create-home --shell /usr/sbin/nologin portfolio
id deploy-portfolio >/dev/null 2>&1 || useradd --system --user-group --home-dir /var/lib/deploy-portfolio --no-create-home --shell /bin/sh deploy-portfolio
install -d -m 755 /opt/portfolio /opt/portfolio/versions /var/lib/deploy-portfolio /var/lib/deploy-portfolio/.ssh
install -d -m 700 -o deploy-portfolio -g root /opt/portfolio/arrivee
install -d -m 700 /var/backups/portfolio
install -d -m 755 /etc/portfolio

echo "2/4 Réglages"
# Lit un fichier .env comme le fait Next.js (guillemets, commentaires en fin de ligne) et l'écrit pour systemd.
lire_env() {
  tr -d '\r' < "$1" | sed -nE \
    -e "s/^([A-Z_]+)=[[:space:]]*\"([^\"]*)\".*$/\1='\2'/p; t" \
    -e "s/^([A-Z_]+)=[[:space:]]*'([^']*)'.*$/\1='\2'/p; t" \
    -e "s/^([A-Z_]+)=[[:space:]]*([^#]*[^#[:space:]])?[[:space:]]*(#.*)?$/\1='\2'/p"
}
# Tant qu'aucune version n'est installée, les réglages sont repris de l'ancien site.
if [ ! -s /etc/portfolio/env ] || [ ! -e /opt/portfolio/actuel ]; then
  # Seulement ce que le site utilise.
  (umask 077; lire_env $OLD | grep -E '^(DB_HOST|DB_PORT|DB_USER|DB_PASSWORD|DB_NAME|API_SECRET_TOKEN)=' > /etc/portfolio/env.tmp)
  [ "$(cut -d= -f1 /etc/portfolio/env.tmp | sort -u | wc -l)" = 6 ] || fail "il manque des réglages dans $OLD"
  mv /etc/portfolio/env.tmp /etc/portfolio/env
fi
if [ -s smtp.env ]; then
  (umask 077; grep -vE '^(SMTP_|CV_NOTIFY_TO=)' /etc/portfolio/env > /etc/portfolio/env.tmp || true; lire_env smtp.env >> /etc/portfolio/env.tmp)
  mv /etc/portfolio/env.tmp /etc/portfolio/env
fi
! grep -qE "^[A-Z_]+='.*'.*'$" /etc/portfolio/env || fail "un réglage contient une apostrophe, ce n'est pas pris en charge"
[ ! -s cv.pdf ] || install -m 640 -o root -g portfolio cv.pdf /etc/portfolio/cv.pdf

echo "3/4 Services"
install -m 755 portfolio /usr/local/sbin/portfolio
install -m 644 portfolio.service /etc/portfolio/portfolio.service
# Copie de l'ancien service, remis en place si la première version ne démarre pas.
[ -e /etc/portfolio/ancien.service ] || install -m 644 /etc/systemd/system/portfolio.service /etc/portfolio/ancien.service
install -m 644 portfolio-activer.path portfolio-activer.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable -q portfolio.service
systemctl enable -q --now portfolio-activer.path

echo "4/4 Accès de GitHub et sauvegarde"
# Cette clé ne peut écrire que dans le dossier d'arrivée.
if [ -s cle.pub ]; then
  printf 'restrict,command="/usr/bin/rrsync -wo -munge /opt/portfolio/arrivee" %s\n' "$(cat cle.pub)" > /var/lib/deploy-portfolio/.ssh/authorized_keys
  chmod 644 /var/lib/deploy-portfolio/.ssh/authorized_keys
fi
portfolio sauvegarder

if [ ! -e /opt/portfolio/actuel ]; then
  echo
  echo "Le contenu du CV en base peut être remplacé par celui du dépôt à la première mise en ligne."
  echo "La base est sauvegardée juste avant. Les textes modifiés à la main seront perdus."
  printf 'Remplacer le contenu ? (oui/non) : '; read -r answer
  if [ "$answer" = oui ]; then touch /etc/portfolio/contenu-a-remplacer; else rm -f /etc/portfolio/contenu-a-remplacer; fi
fi
echo; echo "Installation terminée. Le site en ligne n'a pas changé."
