#!/bin/sh
# À lancer sur votre Mac : sh deploy/installer.sh [serveur]
# Prépare le serveur et donne à GitHub une clé qui permet seulement d'y déposer une nouvelle version.
set -eu
umask 077
SERVER=${1:-myserver}
cd "$(dirname "$0")/.."

CV=private/cv-houssem-madani.pdf
[ -s $CV ] || { echo "$CV est introuvable." >&2; exit 1; }
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
HOST=$(ssh -G "$SERVER" | awk '$1 == "hostname" { print $2 }')
KNOWN=$(ssh-keygen -F "$HOST" | grep -v '^#') || { echo "Connectez-vous d'abord une fois au serveur : ssh $SERVER" >&2; exit 1; }

PACK=$(mktemp -d); KEY=$(mktemp -d); trap 'rm -rf "$PACK" "$KEY"' EXIT
cp deploy/portfolio deploy/portfolio.service deploy/portfolio-activer.* deploy/installer-serveur.sh "$PACK/"
cp $CV "$PACK/cv.pdf"
# Réglages d'envoi des e-mails, copiés du .env local s'ils y sont.
grep -E '^(SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_PASSWORD|CV_NOTIFY_TO)=.' .env > "$PACK/smtp.env" ||
  echo "Pas de réglage SMTP dans .env : aucun e-mail ne partira pour les téléchargements du CV."

# La clé est créée une seule fois.
NEW_KEY=
if ! gh secret list -R "$REPO" | grep -q '^DEPLOY_SSH_KEY'; then
  NEW_KEY=oui
  ssh-keygen -q -t ed25519 -N '' -C github-portfolio -f "$KEY/deploy"
  cp "$KEY/deploy.pub" "$PACK/cle.pub"
fi

REMOTE=portfolio-installation
COPYFILE_DISABLE=1 tar --no-xattrs -czf - -C "$PACK" . |
  ssh "$SERVER" "umask 077; rm -rf $REMOTE; mkdir $REMOTE; tar -xzmf - -C $REMOTE"
ssh -t "$SERVER" "sudo sh $REMOTE/installer-serveur.sh; code=\$?; rm -rf $REMOTE; exit \$code"

if [ -n "$NEW_KEY" ]; then
  printf %s "$HOST" | gh secret set DEPLOY_HOST -R "$REPO"
  printf '%s\n' "$KNOWN" | gh secret set DEPLOY_KNOWN_HOSTS -R "$REPO"
  gh secret set DEPLOY_SSH_KEY -R "$REPO" < "$KEY/deploy"
fi
echo "Tout est prêt : fusionnez la pull request pour mettre le site en ligne."
