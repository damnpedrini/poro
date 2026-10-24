// Gera ícones, splash e logo in-app a partir do logo vetorial. Uso: npm run icons
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const GREEN = '#0B3A21';
const CREAM = '#F3F0E6';

// Coordenadas do desenho original (logo ocupa ~x 206-578, y 211-584).
const P =
  'M238,214 H390 C460,214 500,270 500,346 C500,422 460,478 390,478 H300 V537 Q300,583 254,583 Q208,583 208,537 V244 Q208,214 238,214 Z';
const LEAF_CUT = 'M265,424 C262,330 330,290 432,281 C436,360 395,432 300,432 C285,432 272,430 265,424 Z';
const VEIN = 'M302,428 C315,380 340,348 380,326';
const SMALL_LEAF = 'M577,212 C577,250 560,278 531,278 C515,278 508,277 506,276 C506,240 530,214 577,212 Z';

const place = (scale) => `translate(512 512) scale(${scale}) translate(-392 -397.5)`;

function logo({ scale, bg, cream = CREAM, cut = GREEN }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ''}
  <g transform="${place(scale)}">
    <path d="${P}" fill="${cream}"/>
    <path d="${LEAF_CUT}" fill="${cut}"/>
    <path d="${VEIN}" fill="none" stroke="${cream}" stroke-width="7" stroke-linecap="round"/>
    <path d="${SMALL_LEAF}" fill="${cream}"/>
  </g>
</svg>`;
}

function monochrome(scale) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="${place(scale)}" fill="#fff">
    <path d="${P} ${LEAF_CUT}" fill-rule="evenodd"/>
    <path d="${VEIN}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <path d="${SMALL_LEAF}"/>
  </g>
</svg>`;
}

const solid = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${GREEN}"/></svg>`;

const render = (svg, size, file) =>
  sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);

for (const app of ['apps/customer', 'apps/admin']) {
  const dir = join(root, app, 'assets/images');
  mkdirSync(dir, { recursive: true });
  await Promise.all([
    render(logo({ scale: 1.5, bg: GREEN }), 1024, join(dir, 'icon.png')),
    render(logo({ scale: 1.5, bg: GREEN }), 96, join(dir, 'favicon.png')),
    render(solid, 1024, join(dir, 'android-icon-background.png')),
    render(logo({ scale: 1.25 }), 1024, join(dir, 'android-icon-foreground.png')),
    render(monochrome(1.25), 1024, join(dir, 'android-icon-monochrome.png')),
    render(logo({ scale: 1.6 }), 1024, join(dir, 'splash-icon.png')),
  ]);
}

const uiDir = join(root, 'packages/ui/assets');
mkdirSync(uiDir, { recursive: true });
await render(logo({ scale: 1.5, bg: GREEN }), 256, join(uiDir, 'logo.png'));

console.log('Ícones gerados.');
