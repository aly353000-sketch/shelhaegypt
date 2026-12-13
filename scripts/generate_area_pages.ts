import fs from 'fs';
import path from 'path';
import { LUXURY_AREAS_DATA } from '../src/data/luxuryAreasData';
import {
  AREAS_BASE_PATH,
  validateAreaPages,
  buildAreaPageHtml,
  buildAreasIndexHtml,
  containsPrice,
} from '../src/utils/areaPages';

const areas = Object.values(LUXURY_AREAS_DATA);

const validation = validateAreaPages(areas);
if (!validation.valid) {
  console.error('❌ Area page validation failed:');
  for (const err of validation.errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

const publicAreasDir = path.resolve(`public${AREAS_BASE_PATH}`);
fs.mkdirSync(publicAreasDir, { recursive: true });

// 1. /public/areas/index.html — hub linking every area page
fs.writeFileSync(path.join(publicAreasDir, 'index.html'), buildAreasIndexHtml(areas), 'utf8');

// 2. /public/areas/<slug>/index.html — one crawlable page per area
for (const area of areas) {
  const dir = path.join(publicAreasDir, area.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), buildAreaPageHtml(area, areas), 'utf8');
}

// 3. Keep an existing dist/ in sync when this script runs after a build
const distAreasDir = path.resolve(`dist${AREAS_BASE_PATH}`);
if (fs.existsSync(path.resolve('dist'))) {
  fs.cpSync(publicAreasDir, distAreasDir, { recursive: true });
}

// Guard: area pages must never carry prices (business rule for these pages)
const priceLeaks: string[] = [];
for (const file of [
  path.join(publicAreasDir, 'index.html'),
  ...areas.map((a) => path.join(publicAreasDir, a.slug, 'index.html')),
]) {
  const html = fs.readFileSync(file, 'utf8');
  const body = html.replace(/<script[\s\S]*?<\/script>/g, ' ');
  if (containsPrice(body)) {
    priceLeaks.push(path.relative(process.cwd(), file));
  }
}
if (priceLeaks.length > 0) {
  console.error('❌ Price text found in area pages:');
  for (const f of priceLeaks) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`✓ Generated ${AREAS_BASE_PATH}/ hub + ${areas.length} static area pages (no prices).`);
