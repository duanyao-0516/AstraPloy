// Regenerate 720 v93 Stroop golden traces with --write.
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const file = new URL('../../miniProgram/pages/youxi/stroop/stroop.js', import.meta.url);
const require = createRequire(file);
const names = ['红', '蓝', '绿', '黄', '紫', '橙'];
const colors = ['#FF0000', '#0000FF', '#00FF00', '#FFE135', '#800080', '#FFA500'];
function hash(s) { let v = 0; for (let i = 0; i < s.length; i++) v = (Math.imul(v,31) + s.charCodeAt(i)) | 0; return v; }
const output = [];
let value, draws, page;
vm.runInNewContext(fs.readFileSync(file, 'utf8'), {
  Math: Object.assign(Object.create(Math), {random() { draws++; value = (Math.imul(value,1664525) + 1013904223) >>> 0; return value / 4294967296; }}),
  require, console: { log() {} },
  Page(model) { page = {...model, setData(patch) { Object.assign(this.data,patch); }, startWordDisplay() {}}; }
});
const yesNo = 'true,false';
const questions = {
  colorToMeaning:'左边文字的颜色是否与右边文字的含义一致？', meaningToColor:'左边文字的含义是否与右边文字的颜色一致？',
  frameToColor:'外框颜色是否与文字颜色一致？', frameToMeaning:'外框颜色是否与文字含义一致？',
  colorToMeaning4:'文字颜色是否与文字含义一致？', textColor:'这个文字的颜色是什么？', frameColor:'外框的颜色是什么？',
  color:'这个文字的颜色是什么？', meaning:'这个文字的含义是什么？', leftFrameToRightMeaning:'左边外框的颜色是否与右边文字的含义一致？',
  leftColorToRightMeaning:'左边文字的颜色是否与右边文字的含义一致？',leftMeaningToRightFrame:'左边文字的含义是否与右边外框的颜色一致？',
  leftMeaningToRightColor:'左边文字的含义是否与右边文字的颜色一致？'
};
const word = (text, color, frame) => [names.indexOf(text), colors.indexOf(color), colors.indexOf(frame)].join(',');
for (let level = 1; level <= 9; level++) {
  const hashes = [];
  for (let seed = 0; seed < 80; seed++) {
    value = Math.imul(seed + 1,2654435761) >>> 0; draws = 0;
    page.data.level = level;
    if (level === 9) page.initLevel9(); else page.generateQuestion();
    const q = page.data.currentQuestion;
    let trace;
    if (level === 9) {
      trace = [draws,page.data.memoryWords.map(w => word(w.text,w.color)).join('|'),page.data.memoryQuestions.map(q => q.questionText + '=' + q.correctAnswer).join('|')];
    } else {
      const words = q.grid ? q.grid.map(w => word(w.text,w.color)) : q.leftText ?
        [word(q.leftText,q.leftColor,q.leftFrameColor),word(q.rightText,q.rightColor,q.rightFrameColor)] : [word(q.text,q.color ?? q.textColor,q.frameColor)];
      const prompt = level === 1 ? '文字的颜色与含义是否一致？' : level === 7 ? '找出唯一一个文字颜色与含义相匹配的选项' : level === 8 ?
        '点击两个格子进行配对消除：文字颜色与文字含义相同即可消除' : questions[level === 4 && q.compareType === 'colorToMeaning' ? 'colorToMeaning4' : (q.questionType ?? q.compareType)];
      trace = [draws,words.join('|'),prompt,q.correctAnswer ?? q.isMatched ?? q.matchedIndex ?? '', q.options?.join(',') ?? (level <= 6 ? yesNo : '')];
    }
    hashes.push(hash(trace.join('\u001e')));
    if (process.argv.includes('--rows')) console.log(JSON.stringify([level,seed,...trace]));
  }
  output.push('    intArrayOf(\n' + hashes.reduce((rows,n,i) => { if (i % 8 === 0) rows.push([]); rows.at(-1).push(n); return rows; },[]).map(row => '        ' + row.join(', ') + ',').join('\n') + '\n    ),');
}
if (process.argv.includes('--write')) {
  const target = new URL('../../shared/src/commonTest/kotlin/astraploy/thinking/StroopOracle.kt',import.meta.url);
  fs.writeFileSync(target, 'package astraploy.thinking\n\n// Generated from the v93 Stroop page by tests/parity/reasoning-stroop.mjs --write.\ninternal val stroopOracle = listOf(\n' + output.join('\n') + '\n)\n');
}

// Exercise the real page handlers twice without unloading. The second round starts
// with the score and longest streak from the first round even though total resets.
if (process.argv.includes('--scores')) {
  const snapshots = [];
  const saved = new Map();
  const tick = () => {};
  let live;
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), {
    require, console: {log() {}}, setTimeout: tick, setInterval: tick,
    wx: { showToast() {}, getStorageSync(k) { return saved.get(k); }, setStorageSync(k,v) { saved.set(k,JSON.parse(JSON.stringify(v))); } },
    Page(model) { live = {...model, setData(p) { Object.assign(this.data,p); }}; }
  });
  live.loadBestRecords();
  for (const inputs of ['1110010111','1111111111']) {
    live.startGame({currentTarget:{dataset:{level:1}}});
    const d=live.data;
    for (const bit of inputs) {
      d.isChecking = false;
      d.currentQuestion = {text:'红',color:'#FF0000'};
      live.checkAnswer({currentTarget:{dataset:{answer:bit === '1' ? 'true' : 'false'}}});
    }
    snapshots.push([d.score,d.totalQuestions,d.currentStreak,d.bestStreak,d.accuracyText]);
    live.backToLevels();
  }
  console.log(JSON.stringify(snapshots));
}
