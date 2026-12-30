#!/usr/bin/env bash
# Redirige http → https. À lancer sur le serveur, une fois le certificat créé :
#   bash ~/julien-c/scripts/https.sh
# Peut être relancé sans risque : la règle n'est ajoutée qu'une fois.
set -euo pipefail

fichiers=$(grep -ls "julien-c" "$HOME"/*/.htaccess || true)
[ -n "$fichiers" ] || { echo "Aucun .htaccess de l'application trouvé."; exit 1; }

while IFS= read -r f; do
  if grep -q "HTTPS JULIEN C" "$f"; then echo "Déjà actif : $f"; continue; fi
  tmp=$(mktemp)
  cat - "$f" > "$tmp" <<'EOF'
# HTTPS JULIEN C
RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !=https
RewriteCond %{REQUEST_URI} !^/\.well-known/
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]

EOF
  cp "$f" "$HOME/htaccess.sauvegarde"
  cat "$tmp" > "$f"
  rm "$tmp"
  echo "Redirection ajoutée : $f (copie de l'ancien fichier : ~/htaccess.sauvegarde)"
done <<< "$fichiers"
