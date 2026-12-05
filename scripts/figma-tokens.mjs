import dotenv from 'dotenv';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';

dotenv.config({ path: '.env.local' });

const FIGMA_TOKEN = process.env.FIGMA_TOKEN;
const FIGMA_FILE_ID = process.env.FIGMA_FILE_ID;

if (!FIGMA_TOKEN || !FIGMA_FILE_ID) {
  console.error('Missing FIGMA_TOKEN or FIGMA_FILE_ID in .env.local');
  process.exit(1);
}

console.log('Fetching variables from Figma...');

const res = await fetch(
  `https://api.figma.com/v1/files/${FIGMA_FILE_ID}/variables/local`,
  { headers: { 'X-Figma-Token': FIGMA_TOKEN } }
);

if (!res.ok) {
  console.error('Figma API error:', res.status, await res.text());
  process.exit(1);
}

const data = await res.json();
mkdirSync('tokens', { recursive: true });
writeFileSync('tokens/figma-variables.json', JSON.stringify(data, null, 2));
console.log('✅ Tokens saved to tokens/figma-variables.json');
