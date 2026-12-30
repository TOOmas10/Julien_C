#!/usr/bin/env bash
# Mise en ligne sur o2switch, à lancer sur le Mac après un git push :
#   bash scripts/deploy.sh
#
# Le Linux d'o2switch est trop ancien pour Turbopack : le site est compilé ici,
# puis seul le résultat (.next) est envoyé au serveur.
#
# Réglages dans .env.deploy (jamais envoyé sur GitHub) :
#   SERVEUR=sc1xxxxxxxx@xxxx.o2switch.net     identifiant de la LUNE
#   SITE_URL=https://tondomaine.fr
#   GA_ID=G-XXXXXXX                           (facultatif)
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env.deploy ] || { echo "Fichier .env.deploy manquant (voir README)."; exit 1; }
source .env.deploy
: "${SERVEUR:?SERVEUR manquant dans .env.deploy}" "${SITE_URL:?SITE_URL manquant dans .env.deploy}"
BRANCHE="${BRANCHE:-o2switch}"
[[ "$BRANCHE" =~ ^[A-Za-z0-9._/-]+$ ]] || { echo "Nom de branche invalide."; exit 1; }

# Le serveur récupère le code sur GitHub : il doit être identique à celui compilé ici.
[ "$(git branch --show-current)" = "$BRANCHE" ] || { echo "Place-toi sur la branche $BRANCHE."; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "Des changements ne sont pas commités."; git status --short; exit 1; }
git fetch --quiet
[ "$(git rev-parse HEAD)" = "$(git rev-parse '@{u}')" ] || { echo "Fais d'abord un git push (ou un git pull)."; exit 1; }

export NEXT_PUBLIC_APP_URL="${SITE_URL%/}"
export BETTER_AUTH_URL="$NEXT_PUBLIC_APP_URL"
export NEXT_PUBLIC_GA_ID="${GA_ID:-}"
# Adresse factice : la compilation ne doit lire aucune base de données.
export DATABASE_URL="mysql://aucun:aucun@127.0.0.1:9/aucune"
# Clé jetable pour la compilation : la vraie est dans le .env du serveur.
export BETTER_AUTH_SECRET="$(openssl rand -hex 32)"

rm -rf .next
npx prisma generate
NODE_ENV=production npm run build

distant='
set -euo pipefail
cd ~/julien-c
[ -f .env ] || { echo "Fichier .env manquant sur le serveur."; exit 1; }
NODE_BIN=/opt/alt/alt-nodejs24/root/usr/bin
if [ -d "$NODE_BIN" ]; then export PATH="$NODE_BIN:$PATH"; fi
rm -rf .next.nouveau && mkdir .next.nouveau
tar xzf - -C .next.nouveau --strip-components=1
exec </dev/null
git fetch --quiet
git checkout --quiet "$BRANCHE"
git pull --quiet --ff-only
# cPanel crée parfois un lien node_modules vers son propre dossier, que Next.js refuse.
if [ -L node_modules ]; then rm node_modules; fi
if ! cmp -s package-lock.json node_modules/.lock-installe; then
  npm ci --include=dev
  cp package-lock.json node_modules/.lock-installe
fi
npx prisma migrate deploy
rm -rf .next.ancien
if [ -d .next ]; then mv .next .next.ancien; fi
mv .next.nouveau .next
mkdir -p tmp && touch tmp/restart.txt
rm -rf .next.ancien
echo "Site mis à jour."
'

echo "Envoi vers $SERVEUR (mot de passe de la lune si demandé)..."
COPYFILE_DISABLE=1 tar czf - --exclude .next/cache --exclude .next/dev --exclude .next/types \
  --exclude .next/diagnostics --exclude '.next/trace*' .next | ssh "$SERVEUR" "BRANCHE=$BRANCHE; $distant"
