import { mkdir, writeFile } from 'node:fs/promises';

const sourcePages = [
  {
    category: 'dog-food',
    label: 'อาหารสุนัขและขนม',
    take: 18,
    url: 'https://www.central.co.th/en/home-lifestyle/pet-supplies/dogs/dog-food-snacks',
  },
  {
    category: 'cat-food',
    label: 'อาหารแมวและขนม',
    take: 18,
    url: 'https://www.central.co.th/en/home-lifestyle/pet-supplies/cats/cat-food-snacks',
  },
  {
    category: 'dog-daily',
    label: 'ของใช้สำหรับสุนัข',
    take: 14,
    url: 'https://www.central.co.th/en/home-lifestyle/pet-supplies/dogs',
  },
  {
    category: 'cat-daily',
    label: 'ของใช้สำหรับแมว',
    take: 14,
    url: 'https://www.central.co.th/en/home-lifestyle/pet-supplies/cats',
  },
  {
    category: 'fish',
    label: 'ของใช้สำหรับปลา',
    take: 10,
    url: 'https://www.central.co.th/en/home-lifestyle/pet-supplies/aquatics-fishes',
  },
  {
    category: 'pet-home',
    label: 'ของใช้สัตว์เลี้ยง',
    take: 18,
    url: 'https://www.central.co.th/en/home-lifestyle/pet-supplies',
  },
];

const headers = {
  'user-agent': 'Mozilla/5.0 (compatible; Paw Room demo catalogue)',
};

function readJsonObject(text, start) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const character = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === '{') depth += 1;
    else if (character === '}' && --depth === 0) return text.slice(start, index + 1);
  }
  return null;
}

async function getHits(page) {
  const response = await fetch(page.url, { headers });
  if (!response.ok) throw new Error(`Could not read ${page.url}: ${response.status}`);
  const html = await response.text();
  const match = html.match(/self\.\__next_f\.push\(\[1,"([\s\S]*?)"\]\)/);
  if (!match) throw new Error(`No Next.js payload found for ${page.url}`);
  const decoded = JSON.parse('"' + match[1] + '"');
  const marker = decoded.indexOf('initialData');
  if (marker < 0) throw new Error(`No product payload found for ${page.url}`);
  const start = decoded.indexOf('{', marker);
  const data = JSON.parse(readJsonObject(decoded, start));
  if (!Array.isArray(data.hits)) throw new Error(`No product hits found for ${page.url}`);
  return data.hits;
}

function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function toRecord(product, page) {
  const id = product.id || product.objectID;
  const imagePath = product.image_url || product.thumbnail_url || product.image || '';
  const imageUrl = imagePath.startsWith('http') ? imagePath : `https://assets.central.co.th/${imagePath}`;
  const name = cleanText(product.name_th || product.name || product.name_en || 'สินค้าเพ็ทช็อป');
  const englishName = cleanText(product.name_en || product.name || 'Pet shop item');
  const price = Number(product.final_price || product.price || product.fullPrice || 0);
  return {
    id,
    brand: cleanText(product.brand_name || ''),
    name,
    englishName,
    price,
    color: cleanText(product.color_group_th || product.color_th || product.size || ''),
    image: `/products/${id}.webp`,
    source: `https://www.central.co.th/th/${product.url_key || ''}`,
    sourcePage: page.url,
    category: page.category,
    categoryLabel: page.label,
    imageUrl,
  };
}

async function downloadImage(record) {
  const response = await fetch(record.imageUrl, { headers });
  if (!response.ok) throw new Error(`Could not download ${record.id}: ${response.status}`);
  const content = Buffer.from(await response.arrayBuffer());
  await writeFile(new URL(`../public${record.image}`, import.meta.url), content);
}

const records = [];
const seen = new Set();
for (const page of sourcePages) {
  const hits = await getHits(page);
  for (const product of hits) {
    if (records.length >= 60) break;
    const record = toRecord(product, page);
    if (!record.id || !record.imageUrl || !record.price || record.price > 1500 || seen.has(record.id)) continue;
    seen.add(record.id);
    records.push(record);
  }
  if (records.length >= 60) break;
}

if (records.length < 50) throw new Error(`Only collected ${records.length} products`);
await mkdir(new URL('../public/products/', import.meta.url), { recursive: true });
for (const record of records) await downloadImage(record);

const output = `export interface Product {\n  id: string;\n  brand: string;\n  name: string;\n  englishName: string;\n  price: number;\n  color: string;\n  image: string;\n  source: string;\n  sourcePage: string;\n  category: string;\n  categoryLabel: string;\n  imageUrl: string;\n}\n\nexport const products: Product[] = ${JSON.stringify(records, null, 2)};\n`;
await writeFile(new URL('../lib/products.ts', import.meta.url), output);
console.log(`Collected ${records.length} products and downloaded ${records.length} images.`);
