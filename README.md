# Panal Game AI

Videojuego para aprender inteligencia artificial con Bee.AI.

## Partes

| Carpeta | Qué es |
|---|---|
| `public/` | El juego (HTML, JS, imágenes, música y videos). |
| `server/server.js` | Servidor del juego sin dependencias (Node 18+): sirve `public/` y la API de ranking y opiniones. |
| `deploy/` | Instalación y actualización automática en un VPS Ubuntu/Debian. |
| `app/` | Apps de Android e iPhone hechas con Capacitor. |

## Sitio web (VPS)

En la terminal del VPS, como root:

```bash
curl -fsSL https://raw.githubusercontent.com/alonsosustaita94-blip/panal-game-ai/main/deploy/install.sh | bash -s -- juego.panallabs.com.mx
```

- Instala nginx, Node.js y el certificado HTTPS (Let's Encrypt).
- Crea el servicio `panal-game` y un temporizador que trae la versión más nueva de GitHub cada 5 minutos.
- Al final muestra el enlace de **vista de creador** (`?admin=…`) para ver las opiniones de los jugadores. La clave vive en `/etc/panal-game.env`.
- Los datos (ranking y opiniones) se guardan en `/var/lib/panal-game/`.

Comandos útiles: `systemctl status panal-game`, `journalctl -u panal-game -n 50`, `bash /opt/panal-game/deploy/update.sh`.

## Apps (Android e iPhone)

Requisitos: Node 24+, JDK 21 y Android SDK (Android) o una Mac con Xcode (iPhone).

```bash
cd app
npm install
npm run android          # APK de prueba: android/app/build/outputs/apk/debug/
npm run android:release  # paquete para Google Play (necesita la llave de firma)
npm run sync && npx cap open ios   # en una Mac, abre el proyecto en Xcode
```

La app incluye el juego, pero los videos se reproducen desde `https://juego.panallabs.com.mx`, así pesa unos 20 MB.
