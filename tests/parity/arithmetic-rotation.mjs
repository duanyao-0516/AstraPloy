import { createRequire } from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
let page;
global.getApp = () => ({});
global.Page = definition => { page = definition; };
global.wx = { showToast() {} };
require('../../miniProgram/pages/youxi/rotate/rotate.js');
const ctx = { clearRect() {} };
const ctxList = n => Array.from({length:n}, () => ({ctx,canvas:{getContext:()=>ctx}}));
const savedLog = console.log;
console.log = () => {};
const hashes = [];
const tile = (grid, angle = 0, side = 3, pair = -1) => [grid.map(x=>x?1:0).join(''),angle,side,pair].join('/');
for (const [level, matched] of [[1,0],[2,0],[3,0],[4,0],[4,8],[4,16]]) {
  let hash = 2166136261;
  for(let n=0;n<48;n++) {
    let seed = n + 938;
    let calls = 0;
    Math.random = () => {
      if (++calls > 50000) throw Error('exhausted');
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed / 4294967296;
    };
    let upper = [];
    const instance = {
      ...page, data: {...structuredClone(page.data), level, matchedCount:matched},
      setData(values) { Object.assign(this.data,values); },
      standardCtx:ctx, rotatedCtx:ctx, largeCtx:ctx, optionCanvases:ctxList(8), matchCanvases:ctxList(16),
      drawGrid() {}, drawLargeGrid(ctx, grids,angles) {upper=grids.map((g,i)=>tile(g,angles[i]));}
    };
    let line;
    try {
      instance.generateQuestion();
      const q = instance.data.currentQuestion;
      let options=[], flags=[];
      if(level===1) { upper=[tile(q.grid,q.standardRotation)]; options=[tile(q.rotatedGrid,q.rotatedRotation)]; flags=q.canRotate?[0]:[]; }
      else if(level===2 || level===3) {
        if(level===2) upper=[tile(q.standardGrid)];
        options=q.options.map(x=>tile(x.grid,x.rotation));
        flags=q.correctAnswers.flatMap((v,i)=>v?[i]:[]);
      } else if(instance.pairInfo) options=instance.pairInfo.map(x=>tile(x.grid,x.rotation,x.gridSize,x.pairIndex));
      if(level===4 && !instance.pairInfo) line='failed';
      else line=[upper.join(';'),options.join(';'),flags.join(',')].join('|');
    } catch (error) { if (error.message!=='exhausted') throw error; line='failed'; }
    for(const char of line+'\n') hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
  }
  hashes.push(hash);
}
const file = new URL('../../shared/src/commonTest/kotlin/astraploy/thinking/RotationOracle.kt',import.meta.url);
const result = `package astraploy.thinking

// Emitted by tests/parity/arithmetic-rotation.mjs from the v93 page.
internal val rotationOracle = listOf(${hashes.map(n=>n+'L').join(', ')})
`;
if(process.argv.includes('--write')) fs.writeFileSync(file,result); else assert.equal(fs.readFileSync(file,'utf8'),result);
savedLog('288 archived rotation rounds checked across four levels and all pairing stages');
