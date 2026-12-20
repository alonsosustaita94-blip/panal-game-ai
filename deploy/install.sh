#!/usr/bin/env bash
# Panal Game AI · instalación en un VPS Ubuntu/Debian (Hostinger u otro)
# Uso (como root, en la terminal del VPS):
#   curl -fsSL https://raw.githubusercontent.com/alonsosustaita94-blip/panal-game-ai/main/deploy/install.sh | bash -s -- juego.panallabs.com.mx
# Se puede volver a ejecutar sin problema: actualiza lo que ya exista.
set -euo pipefail
DOMAIN="${1:-juego.panallabs.com.mx}"
REPO_URL="${REPO_URL:-https://github.com/alonsosustaita94-blip/panal-game-ai.git}"
BRANCH="${BRANCH:-main}"
DIR=/opt/panal-game
DATA=/var/lib/panal-game
ENVF=/etc/panal-game.env
say() { printf '\n\033[1;33m🐝 %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31m✖ %s\033[0m\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "Ejecuta este comando como root (o con sudo)."
command -v apt-get >/dev/null || die "Este instalador es para Ubuntu o Debian."

say "Revisando qué hay ya en el servidor"
command -v ss >/dev/null || apt-get install -y -qq iproute2 >/dev/null
WHO80=$(ss -ltnpH 'sport = :80' 2>/dev/null | grep -o 'users:(("[^"]*' | head -1 | cut -d'"' -f2 || true)
WHO443=$(ss -ltnpH 'sport = :443' 2>/dev/null | grep -o 'users:(("[^"]*' | head -1 | cut -d'"' -f2 || true)
WEB=nginx
case "${WHO443:-$WHO80}" in
 ""|nginx) WEB=nginx ;;
 caddy) WEB=caddy; command -v caddy >/dev/null && [ -f /etc/caddy/Caddyfile ] || die "Caddy está activo (quizá dentro de Docker) pero no encuentro /etc/caddy/Caddyfile. Copia este mensaje a Claude y lo adaptamos." ;;
 *) die "La parte web del servidor (puertos 80/443) la usa «${WHO443:-$WHO80}». Para no romper lo que ya tienes, no continúo. Copia este mensaje a Claude y lo adaptamos." ;;
esac
echo "Servidor web: $WEB"

say "Instalando programas (git y Node.js)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git curl ca-certificates dnsutils >/dev/null
[ "$WEB" = nginx ] && apt-get install -y -qq nginx certbot python3-certbot-nginx >/dev/null
NODE_MAJOR=$(node -v 2>/dev/null | sed 's/^v\([0-9]*\).*/\1/' || echo 0)
if [ "${NODE_MAJOR:-0}" -lt 18 ]; then
 curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
 apt-get install -y -qq nodejs >/dev/null
fi
echo "Node $(node -v)"

say "Descargando el juego"
id panal >/dev/null 2>&1 || useradd --system --home "$DATA" --shell /usr/sbin/nologin panal
if [ -d "$DIR/.git" ]; then
 git -C "$DIR" fetch -q origin "$BRANCH" && git -C "$DIR" reset -q --hard "origin/$BRANCH"
else
 rm -rf "$DIR"; git clone -q --depth 1 -b "$BRANCH" "$REPO_URL" "$DIR"
fi
git config --global --add safe.directory "$DIR" || true
mkdir -p "$DATA"; chown panal:panal "$DATA"; chmod 750 "$DATA"

if [ ! -f "$ENVF" ]; then
 PORT=8080; while ss -ltnH "sport = :$PORT" | grep -q .; do PORT=$((PORT+1)); done
 umask 077
 cat > "$ENVF" <<ENV
PORT=$PORT
DATA_DIR=$DATA
PUBLIC_DIR=$DIR/public
ADMIN_KEY=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')
ENV
 chmod 640 "$ENVF"; chgrp panal "$ENVF"
fi
. "$ENVF"

say "Creando el servicio del juego"
cat > /etc/systemd/system/panal-game.service <<UNIT
[Unit]
Description=Panal Game AI
After=network.target
[Service]
User=panal
EnvironmentFile=$ENVF
ExecStart=$(command -v node) $DIR/server/server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$DATA
PrivateTmp=true
[Install]
WantedBy=multi-user.target
UNIT
cat > /etc/systemd/system/panal-game-update.service <<UNIT
[Unit]
Description=Panal Game AI: traer la versión más nueva
[Service]
Type=oneshot
ExecStart=/bin/bash $DIR/deploy/update.sh
UNIT
cat > /etc/systemd/system/panal-game-update.timer <<UNIT
[Unit]
Description=Panal Game AI: revisar actualizaciones cada 5 minutos
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable -q --now panal-game panal-game-update.timer
systemctl restart panal-game

if [ "$WEB" = caddy ]; then
say "Agregando $DOMAIN a Caddy (con HTTPS automático)"
CF=/etc/caddy/Caddyfile
if grep -q "^$DOMAIN" "$CF"; then
 echo "Caddy ya tenía $DOMAIN: lo dejo como está."
else
 cp -a "$CF" "$CF.antes-panal-$(date +%Y%m%d%H%M%S)"
 BK=$(ls -t "$CF".antes-panal-* | head -1)
 cat >> "$CF" <<CADDY

# Panal Game AI (agregado por deploy/install.sh)
$DOMAIN {
	encode gzip
	reverse_proxy 127.0.0.1:$PORT
}
CADDY
 if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then
  systemctl reload caddy && echo "Caddy recargado. Respaldo de la configuración anterior: $BK"
 else
  cp -a "$BK" "$CF"; die "La configuración nueva de Caddy no fue válida; dejé la anterior tal cual. Copia este mensaje a Claude."
 fi
fi
SSL=1
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do curl -fsS -o /dev/null "https://$DOMAIN/api/health" 2>/dev/null && break; sleep 5; done
else
say "Configurando nginx para $DOMAIN"
cat > /etc/nginx/sites-available/panal-game.conf <<NGX
server {
 listen 80;
 listen [::]:80;
 server_name $DOMAIN;
 client_max_body_size 1m;
 gzip on;
 gzip_types text/css application/javascript text/javascript application/json image/svg+xml application/manifest+json;
 location / {
  proxy_pass http://127.0.0.1:$PORT;
  proxy_http_version 1.1;
  proxy_set_header Host \$host;
  proxy_set_header X-Real-IP \$remote_addr;
  proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto \$scheme;
  proxy_set_header Range \$http_range;
  proxy_set_header If-Range \$http_if_range;
 }
}
NGX
ln -sf /etc/nginx/sites-available/panal-game.conf /etc/nginx/sites-enabled/panal-game.conf
nginx -t -q && systemctl reload nginx || systemctl restart nginx
if command -v ufw >/dev/null && ufw status | grep -q active; then ufw allow 'Nginx Full' >/dev/null; fi

say "Revisando el dominio y el candado de seguridad (HTTPS)"
MYIP=$(curl -fsS4 https://api.ipify.org || true)
DNSIP=$(dig +short A "$DOMAIN" @1.1.1.1 | tail -1 || true)
if [ -n "$MYIP" ] && [ "$MYIP" = "$DNSIP" ]; then
 certbot --nginx -d "$DOMAIN" --redirect --non-interactive --agree-tos --register-unsafely-without-email -q && SSL=1 || SSL=0
else
 SSL=0
 echo "El dominio $DOMAIN apunta a «${DNSIP:-nada}» y este servidor es «${MYIP:-?}»."
 echo "Cuando el registro DNS esté listo, vuelve a ejecutar este mismo comando para activar HTTPS."
fi

fi
sleep 1
curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null && OK=1 || OK=0
say "Listo"
[ "$OK" = 1 ] && echo "✔ El juego está corriendo." || echo "✖ El juego no respondió: revisa con  journalctl -u panal-game -n 50"
P=http; [ "$SSL" = 1 ] && P=https
echo "Juego:            $P://$DOMAIN"
echo "Vista de creador: $P://$DOMAIN/?admin=$ADMIN_KEY   (ábrela una vez en tu navegador; no la compartas)"
echo "Las actualizaciones se instalan solas cada 5 minutos desde GitHub."
