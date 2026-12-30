#!/bin/sh
# Installe livraison.tar.gz dans un dossier vide et vérifie le site avec une vraie base.
# Demande une base vide, indiquée par les variables DB_*.
set -eu
dossier=$(mktemp -d)
tar -xzf livraison.tar.gz -C "$dossier"
cd "$dossier"

# Deux fois : la base ne doit pas être modifiée une seconde fois.
./node outils/migrer.mjs
./node outils/migrer.mjs | grep -q 'déjà à jour'
# Deux fois : le contenu ne doit pas être en double.
./node outils/contenu.mjs
./node outils/contenu.mjs

echo '%PDF-test' > cv.pdf
export CV_FICHIER=$dossier/cv.pdf API_SECRET_TOKEN=test PORT=3002 HOSTNAME=127.0.0.1 NODE_ENV=production
./node server.js & pid=$!
trap 'kill $pid; rm -rf "$dossier"' EXIT
site=http://127.0.0.1:3002
for essai in $(seq 30); do curl -fs -o /dev/null $site/ && break; sleep 1; done

verifier() { [ "$2" = "$3" ] || { echo "ÉCHEC : $1 donne « $2 » au lieu de « $3 »" >&2; exit 1; }; echo "OK : $1"; }
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
demande() { code -X POST -H 'Content-Type: application/json' -H 'Sec-Fetch-Site: same-origin' -d "$1" $site/cv; }

page=$(curl -fsS $site/)
verifier "version dans la page" "$(echo "$page" | grep -c "data-version=\"$SITE_VERSION\"")" 1
verifier "expérience SPE7 affichée une fois" "$(echo "$page" | sed 's/<script.*//' | grep -o 'Villebon-sur-Yvette' | wc -l | tr -d ' ')" 1
verifier "lien LinkedIn" "$(echo "$page" | grep -c 'href="https://www.linkedin.com/in/madani-houssem"')" 1
verifier "ville" "$(echo "$page" | grep -c '<span>Juvisy-sur-Orge (91), mobile')" 1
style=$(echo "$page" | grep -oE '/_next/static/[^"]+\.css' | head -1)
verifier "feuille de style" "$(code "$site$style")" 200
for chemin in /robots.txt /sitemap.xml /opengraph-image.png /icon.png; do verifier "$chemin" "$(code $site$chemin)" 200; done
verifier "page inexistante" "$(code $site/page-inexistante)" 404
verifier "CV sans formulaire" "$(code $site/cv)" 405
verifier "CV demandé par un script" "$(code -X POST -d '{}' $site/cv)" 403
verifier "CV, piège à bots" "$(demande '{"email":"a@gmail.com","site_web":"x"}')" 403
verifier "CV, adresse invalide" "$(demande '{"email":"abc"}')" 400
verifier "CV avec une adresse" "$(demande '{"email":"a@gmail.com"}')" 200
