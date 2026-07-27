/**
 * Optimiza el material de multimedia/ para servirlo en la web.
 *
 * Se corre una sola vez (o cada vez que cambien las fotos originales):
 *   node scripts/optimizar-imagenes.js
 *
 * Lee de  multimedia/  y escribe en  public/img/  (nunca al revés).
 * Los originales de multimedia/ pesan entre 2.9 y 6.3 MB cada uno; servirlos
 * tal cual haría la página inusable en celular.
 */

const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const RAIZ = path.join(__dirname, '..');
const ORIGEN = path.join(RAIZ, 'multimedia');
const CATALOGO = path.join(ORIGEN, 'catalogo');
const DESTINO = path.join(RAIZ, 'public', 'img');
const GALERIA = path.join(DESTINO, 'galeria');
const MINIATURAS = path.join(GALERIA, 'mini');

const ANCHO_GRANDE = 1600; // suficiente para pantallas grandes sin exagerar
const ANCHO_MINI = 400; // miniaturas del carrusel
const CALIDAD_GRANDE = 80;
const CALIDAD_MINI = 72;

const kb = (bytes) => (bytes / 1024).toFixed(0) + ' KB';

function asegurarCarpeta(ruta) {
  fs.mkdirSync(ruta, { recursive: true });
}

/**
 * Vuelve transparente el fondo blanco del logo.
 *
 * Se rellena desde los bordes hacia adentro en vez de borrar todo pixel claro,
 * porque el prisma del centro es blanco brillante: un umbral simple lo
 * perforaría. Solo se borra el blanco conectado con el borde de la imagen.
 */
async function recortarFondo(rutaEntrada) {
  const { data, info } = await sharp(rutaEntrada)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h, channels: c } = info;
  const visitado = new Uint8Array(w * h);
  const cola = [];

  const esClaro = (i) => data[i] > 238 && data[i + 1] > 238 && data[i + 2] > 238;

  const encolar = (x, y) => {
    const p = y * w + x;
    if (visitado[p]) return;
    if (!esClaro(p * c)) return;
    visitado[p] = 1;
    cola.push(p);
  };

  for (let x = 0; x < w; x++) {
    encolar(x, 0);
    encolar(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    encolar(0, y);
    encolar(w - 1, y);
  }

  while (cola.length) {
    const p = cola.pop();
    const x = p % w;
    const y = (p / w) | 0;
    if (x > 0) encolar(x - 1, y);
    if (x < w - 1) encolar(x + 1, y);
    if (y > 0) encolar(x, y - 1);
    if (y < h - 1) encolar(x, y + 1);
  }

  // El fondo detectado se vuelve transparente; los bordes suavizados del
  // escudo conservan una transparencia parcial para que no queden dentados.
  for (let p = 0; p < w * h; p++) {
    const i = p * c;
    if (visitado[p]) {
      data[i + 3] = 0;
      continue;
    }
    const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (lum > 232) {
      let vecinoFondo = false;
      const x = p % w;
      const y = (p / w) | 0;
      if (x > 0 && visitado[p - 1]) vecinoFondo = true;
      if (x < w - 1 && visitado[p + 1]) vecinoFondo = true;
      if (y > 0 && visitado[p - w]) vecinoFondo = true;
      if (y < h - 1 && visitado[p + w]) vecinoFondo = true;
      if (vecinoFondo) data[i + 3] = Math.round(255 * Math.max(0, (250 - lum) / 18));
    }
  }

  return sharp(data, { raw: { width: w, height: h, channels: c } }).png();
}

async function procesarFotos() {
  asegurarCarpeta(GALERIA);
  asegurarCarpeta(MINIATURAS);

  const archivos = fs
    .readdirSync(CATALOGO)
    .filter((f) => /\.(png|jpe?g)$/i.test(f))
    .sort();

  console.log(`\nFotos del catálogo (${archivos.length}):`);

  for (const archivo of archivos) {
    const entrada = path.join(CATALOGO, archivo);
    const base = archivo.replace(/\.[^.]+$/, '');
    const salidaGrande = path.join(GALERIA, `${base}.webp`);
    const salidaMini = path.join(MINIATURAS, `${base}.webp`);

    const meta = await sharp(entrada).metadata();

    await sharp(entrada)
      .resize({ width: ANCHO_GRANDE, withoutEnlargement: true })
      .webp({ quality: CALIDAD_GRANDE })
      .toFile(salidaGrande);

    await sharp(entrada)
      .resize({ width: ANCHO_MINI, withoutEnlargement: true })
      .webp({ quality: CALIDAD_MINI })
      .toFile(salidaMini);

    const antes = fs.statSync(entrada).size;
    const despues = fs.statSync(salidaGrande).size;
    const mini = fs.statSync(salidaMini).size;
    console.log(
      `  ${base.padEnd(22)} ${meta.width}x${meta.height}  ${kb(antes).padStart(8)} -> ` +
        `${kb(despues).padStart(7)} (mini ${kb(mini)})`
    );
  }
}

async function procesarLogo() {
  asegurarCarpeta(DESTINO);
  const entrada = path.join(ORIGEN, 'prisma_v1_escudo.png');
  const meta = await sharp(entrada).metadata();
  console.log('\nLogo:', `${meta.width}x${meta.height}`);

  const sinFondo = await recortarFondo(entrada);
  const bufferSinFondo = await sinFondo.toBuffer();

  // Logo completo (escudo + texto), con fondo transparente.
  await sharp(bufferSinFondo)
    .trim({ threshold: 1 })
    .resize({ width: 900, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(path.join(DESTINO, 'logo-completo.webp'));

  // Solo el escudo, para el menú y el favicon: se recorta la parte superior
  // (el escudo ocupa aproximadamente el 65% de arriba de la imagen).
  // El recorte y el ajuste de márgenes van en tuberías separadas: sharp no
  // garantiza el orden entre extract y trim dentro de la misma cadena.
  const alturaEscudo = Math.round(meta.height * 0.655);
  const bufferRecorte = await sharp(bufferSinFondo)
    .extract({ left: 0, top: 0, width: meta.width, height: alturaEscudo })
    .png()
    .toBuffer();
  const bufferEscudo = await sharp(bufferRecorte).trim({ threshold: 1 }).png().toBuffer();

  await sharp(bufferEscudo)
    .resize({ width: 400, withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(path.join(DESTINO, 'escudo.webp'));

  await sharp(bufferEscudo)
    .resize({ width: 180, height: 180, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(DESTINO, 'favicon.png'));

  for (const nombre of ['logo-completo.webp', 'escudo.webp', 'favicon.png']) {
    console.log(`  ${nombre.padEnd(22)} ${kb(fs.statSync(path.join(DESTINO, nombre)).size)}`);
  }
}

async function main() {
  console.log('Optimizando material de multimedia/ hacia public/img/');
  await procesarFotos();
  await procesarLogo();
  console.log('\nListo.');
}

main().catch((error) => {
  console.error('Falló la optimización:', error);
  process.exit(1);
});
