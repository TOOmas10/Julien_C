#!/usr/bin/env bash
# Mise en ligne sur o2switch, à lancer en SSH depuis le dossier du projet :
#   bash scripts/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

NODE_BIN="${NODE_BIN:-/opt/alt/alt-nodejs24/root/usr/bin}"
[ -d "$NODE_BIN" ] && export PATH="$NODE_BIN:$PATH"
export TZ=UTC

[ -f .env ] || { echo "Fichier .env manquant."; exit 1; }

git pull --ff-only
# cPanel crée parfois un lien node_modules vers son propre dossier, que Next.js refuse.
if [ -L node_modules ]; then rm node_modules; fi
npm ci --include=dev
npx prisma migrate deploy
npx prisma generate
NODE_ENV=production npm run build

mkdir -p tmp && touch tmp/restart.txt   # demande à o2switch de relancer l'app
echo "Site mis à jour."
