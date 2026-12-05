import { readFileSync, writeFileSync, mkdirSync } from 'fs';

const tokens = JSON.parse(readFileSync('./tokens/tokens.json', 'utf-8'));

/**
 * Flatten a token group into a flat key→value map.
 * Skips DTCG $ keys, metadata _ keys, and token alias references ({...}).
 * Does NOT include the group name itself — callers pass only the group's children.
 */
function flattenGroup(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$') || key.startsWith('_')) continue;
    const newKey = prefix ? `${prefix}-${key}` : key;
    if (value && typeof value === 'object' && '$value' in value) {
      const val = value.$value;
      if (typeof val === 'string' && val.startsWith('{')) continue; // skip aliases
      result[newKey] = val;
    } else if (value && typeof value === 'object') {
      Object.assign(result, flattenGroup(value, newKey));
    }
  }
  return result;
}

const rootTokens = {};   // goes in :root {}
const darkTokens = {};   // goes in .dark {}

for (const [groupName, groupValue] of Object.entries(tokens)) {
  // Skip DTCG metadata and internal keys
  if (groupName.startsWith('$') || groupName.startsWith('_')) continue;
  if (typeof groupValue !== 'object') continue;

  if (groupName === 'dark') {
    // Dark mode values → .dark {} block
    Object.assign(darkTokens, flattenGroup(groupValue));
  } else {
    // All other groups (color, typography, spacing, sidebar, chart, etc.)
    // strip the group name — flatten only the group's children
    Object.assign(rootTokens, flattenGroup(groupValue));
  }
}

function toCssBlock(selector, vars) {
  const lines = Object.entries(vars)
    .map(([key, val]) => `  --${key}: ${val};`)
    .join('\n');
  return `${selector} {\n${lines}\n}\n`;
}

const css = [
  toCssBlock(':root', rootTokens),
  Object.keys(darkTokens).length ? toCssBlock('.dark', darkTokens) : '',
].join('\n');

mkdirSync('src/styles', { recursive: true });
writeFileSync('src/styles/tokens.css', css);

const rootCount = Object.keys(rootTokens).length;
const darkCount = Object.keys(darkTokens).length;
console.log(`✅ Generated ${rootCount} :root variables + ${darkCount} .dark overrides → src/styles/tokens.css`);
