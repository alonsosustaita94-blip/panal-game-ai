// Copia el juego (../public) a www/ para la app, sin los videos: en la app se ven desde el servidor.
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', '..', 'public'), OUT = path.join(__dirname, '..', 'www');
fs.rmSync(OUT, {recursive: true, force: true});
let n = 0, bytes = 0;
(function copy(a, b) {
 fs.mkdirSync(b, {recursive: true});
 for (const e of fs.readdirSync(a, {withFileTypes: true})) {
  const s = path.join(a, e.name), d = path.join(b, e.name);
  if (e.isDirectory()) copy(s, d);
  else if (!/\.mp4$/i.test(e.name)) { fs.copyFileSync(s, d); n++; bytes += fs.statSync(s).size; }
 }
})(SRC, OUT);
console.log(`www/: ${n} archivos, ${(bytes / 1048576).toFixed(1)} MB (videos desde el servidor)`);
