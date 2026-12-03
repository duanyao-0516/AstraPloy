// Run from the repository with Node. Regenerate the v93 assertions with --write.
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const file = new URL('../../miniProgram/package-shutui/pages/shutui/unified/unified.js', import.meta.url);
const src = fs.readFileSync(file, 'utf8');
const types = ['jichu', 'duoji', 'mi', 'ditui', 'yinshu', 'fenshu', 'jixie', 'duochong', 'tuxing', 'zhouqi'];
const runs = 160;
function archivedPage(random) {
  let page;
  vm.runInNewContext(src, {
    require: createRequire(file),
    Math: Object.assign(Object.create(Math), { random }),
    wx: { getStorageSync: () => null },
    Page: model => { page = { ...model, setData(patch) { Object.assign(this.data, patch); } }; },
  }, { filename: fileURLToPath(file) });
  return page;
}
function graphic(data) {
  if (!data.graphicData) return '';
  const {type, items} = data.graphicData;
  const blanks = data.questionPositions;
  const figures = items.map((item, index) => {
    const hidden = blanks[0] === index;
    if (type === 'circle') return [[item.top], [item.left, hidden ? '?' : item.center, item.right], [item.bottom]];
    if (type === 'triangle') return [[item.v1], [hidden ? '?' : item.center], [item.v2, item.v3]];
    if (type === 'triangleNoCenter') return [[item.v1], [item.v2, hidden ? '?' : item.v3]];
    return item.grid.map((row, r) => row.map((v, c) =>
      (type === 'grid4' ? (hidden && r === 1 && c === 1) : blanks.some(p => p.r === r && p.c === c)) ? '?' : v));
  });
  return type + ':' + figures.map(f => f.map(row => row.join(',')).join('/')).join('|');
}
function hash(text) {
  let value = 0;
  for (let i = 0; i < text.length; ++i) value = (Math.imul(value, 31) + text.charCodeAt(i)) | 0;
  return value;
}
function seedFor(index) {
  return Math.imul(index + 1, 2654435761) >>> 0;
}
const output = [];
for (const type of types) {
  let value = 0, draws = 0;
  const page = archivedPage(() => {
    draws++;
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  });
  page.initDigitSumCache();
  page.data.enabledTypes = [type];
  const hashes = [];
  for (let i = 0; i < runs; i++) {
    value = seedFor(i); draws = 0;
    page.generateQuestion();
    const d = page.data;
    const fields = [draws, d.sequence.join(','), d.questionPosition, d.correctAnswer, d.options.join(','), d.formula, graphic(d)];
    const text = fields.join('\u001e');
    hashes.push(hash(text));
    if (process.argv[2] === '--rows') console.log(JSON.stringify([type, i, ...fields]));
  }
  output.push('        "' + type + '" to intArrayOf(\n' + hashes.reduce((lines, n, i) => {
    if (i % 8 === 0) lines.push([]);
    lines[lines.length - 1].push(n);
    return lines;
  }, []).map(line => '            ' + line.join(', ') + ',').join('\n') + '\n        ),');
}
if (process.argv.includes('--write')) {
  const destination = new URL('../../shared/src/commonTest/kotlin/astraploy/reasoning/ReasoningOracle.kt', import.meta.url);
  fs.writeFileSync(destination, 'package astraploy.reasoning\n\n// Generated from the v93 unified page by tests/parity/reasoning.mjs --write.\ninternal val reasoningOracle = mapOf(\n' + output.join('\n') + '\n)\n');
}
