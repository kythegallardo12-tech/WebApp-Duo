import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/** Both themes' colour tokens meet WCAG AA: 4.5:1 for text, 3:1 for controls and marks. */
const css = fs.readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const tokens = (selector) => Object.fromEntries([...css.slice(css.indexOf(selector)).split('}')[0].matchAll(/--([a-z-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TEXT = [
  ...['text', 'muted', 'accent-text', 'warning', 'error', 'success'].flatMap((fg) => ['bg', 'surface', 'raised', 'hover'].map((bg) => [fg, bg])),
  ['text', 'sunken'],
  ['muted', 'sunken'],
  ['on-accent', 'accent'],
  ['on-accent', 'accent-hover'],
  ['on-accent', 'accent-press'],
  ['accent-text', 'accent-soft'],
  ['on-error', 'error'],
  ['on-error', 'error-hover'],
  ...['success', 'warning', 'error', 'info'].map((tone) => [tone, `${tone}-soft`]),
  ['on-masthead', 'masthead'],
  ['masthead-muted', 'masthead'],
  ['on-masthead', 'masthead-raised'],
  ['on-masthead-mark', 'masthead-mark'],
  ['on-masthead-mark', 'on-masthead'],
];
const MARKS = [
  ...['bg', 'surface', 'raised'].flatMap((bg) => [
    ['control', bg],
    ['accent', bg],
    ['warning-mark', bg],
  ]),
  ['chart', 'surface'],
  ['chart-latest', 'track'],
  ['accent', 'track'],
  ['error', 'track'],
  ['masthead-mark', 'masthead'],
];

for (const [name, selector] of [
  ['light', ':root {'],
  ['dark', ":root[data-theme='dark'] {"],
]) {
  test(`${name} theme colours meet WCAG AA`, () => {
    const t = tokens(selector);
    const low = [...TEXT.map((pair) => [...pair, 4.5]), ...MARKS.map((pair) => [...pair, 3])].flatMap(([fg, bg, min]) => {
      assert.ok(t[fg] && t[bg], `${fg} or ${bg} is not a token`);
      const value = ratio(t[fg], t[bg]);
      return value < min ? [`${fg} on ${bg}: ${value.toFixed(2)} < ${min}`] : [];
    });
    assert.deepEqual(low, []);
  });
}
