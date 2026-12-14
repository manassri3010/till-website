/**
 * Checks WCAG 2.2 contrast for every brand direction in src/styles/tokens.css.
 * Reads the token file directly, so it always tests the values in use.
 * Exits non-zero if any required pair fails.
 */
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** Innermost `selector { declarations }` blocks. */
const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  selector: selector.trim(),
  decls: Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  ),
}));

const palette = Object.assign(
  {},
  ...blocks.filter((b) => b.selector === ':root').map((b) => b.decls),
);
const directions = blocks.filter((b) => b.selector.includes('data-brand'));

// [foreground, background, minimum ratio, label]
const pairs = [
  ['--color-dark-text', '--color-dark-bg', 4.5, 'Body text on dark'],
  ['--color-dark-text', '--color-dark-bg-raised', 4.5, 'Body text on raised dark'],
  ['--color-dark-text-muted', '--color-dark-bg', 4.5, 'Muted text on dark'],
  ['--color-dark-text-muted', '--color-dark-bg-raised', 4.5, 'Muted text on raised dark'],
  ['--color-dark-accent', '--color-dark-bg', 4.5, 'Accent text on dark'],
  ['--color-dark-button-text', '--color-dark-button-bg', 4.5, 'Button label (dark surface)'],
  ['--color-dark-focus', '--color-dark-bg', 3, 'Focus ring on dark'],
  ['--color-tech-accent', '--color-dark-bg', 4.5, 'Tech accent text on dark'],
  ['--palette-error-on-dark', '--color-dark-bg', 4.5, 'Error text on dark'],
  ['--color-light-text', '--color-light-bg', 4.5, 'Body text on light'],
  ['--color-light-text', '--color-light-bg-raised', 4.5, 'Body text on raised light'],
  ['--color-light-text-muted', '--color-light-bg', 4.5, 'Muted text on light'],
  ['--color-light-text-muted', '--color-light-bg-raised', 4.5, 'Muted text on raised light'],
  ['--color-light-button-text', '--color-light-button-bg', 4.5, 'Button label (light surface)'],
  ['--color-light-focus', '--color-light-bg', 3, 'Focus ring on light'],
  ['--palette-error-on-light', '--color-light-bg', 4.5, 'Error text on light'],
  ['--color-light-accent-text', '--color-light-bg', 4.5, 'Orange text on light'],
  ['--color-light-accent-text', '--color-light-bg-raised', 4.5, 'Orange text on raised light'],
];
// Reported but not enforced: decoration-only colours.
const info = [['--color-light-accent', '--color-light-bg', 'Accent on light (lines/large only)']];

function resolve(name, scope, depth = 0) {
  const value = scope[name] ?? palette[name];
  if (!value || depth > 10) throw new Error(`Cannot resolve ${name}`);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  return ref ? resolve(ref[1], scope, depth + 1) : value;
}

function luminance(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

let failures = 0;
for (const dir of directions) {
  const name = dir.selector.match(/data-brand='([^']+)'/)?.[1];
  const live = dir.selector.includes(':root') ? ' (live)' : '';
  console.log(`\nDirection: ${name}${live}`);
  for (const [fg, bg, min, label] of pairs) {
    const [f, b] = [resolve(fg, dir.decls), resolve(bg, dir.decls)];
    if (!f.startsWith('#') || !b.startsWith('#')) {
      console.log(`  ?    ${label}: skipped (non-hex value)`);
      continue;
    }
    const r = ratio(f, b);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(`  ${ok ? 'pass' : 'FAIL'} ${r.toFixed(2).padStart(5)}:1 (min ${min}) ${label}`);
  }
  for (const [fg, bg, label] of info) {
    const r = ratio(resolve(fg, dir.decls), resolve(bg, dir.decls));
    console.log(`  info ${r.toFixed(2).padStart(5)}:1          ${label}`);
  }
}

if (failures) {
  console.error(`\n${failures} contrast pair(s) below WCAG 2.2 AA.`);
  process.exit(1);
}
console.log('\nAll required contrast pairs pass WCAG 2.2 AA.');
