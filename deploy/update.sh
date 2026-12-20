#!/usr/bin/env bash
# Trae la versión más nueva del juego desde GitHub y reinicia si cambió.
set -euo pipefail
DIR=/opt/panal-game; BRANCH="${BRANCH:-main}"
cd "$DIR"
git fetch -q --depth 1 origin "$BRANCH"
if [ "$(git rev-parse HEAD)" != "$(git rev-parse "origin/$BRANCH")" ]; then
 git reset -q --hard "origin/$BRANCH"
 systemctl restart panal-game
 echo "Actualizado a $(git rev-parse --short HEAD)"
fi
