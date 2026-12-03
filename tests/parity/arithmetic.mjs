import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

// Execute the v93 page itself. Only the WeChat page registration, timers and notifications
// are replaced. Question generation, formatting and judging all come from calc.js.
const require = createRequire(import.meta.url);
let page;
global.getApp = () => ({ globalData: { gtotal: 10 } });
global.Page = definition => { page = definition; };
global.wx = { getStorageSync() {}, getSystemInfo() {}, setNavigationBarColor() {}, setNavigationBarTitle() {}, showToast() {} };
require('../../miniProgram/pages/calc/calc.js');
const log = console.log;
console.log = () => {};
const configurations = [
  ...Array.from({ length: 18 }, (_, i) => ({ tihao: i + 1 })),
  { firstDigits: '3', operators: '["+","-","×","÷"]', secondType: 'range', secondRangeMin: '10', secondRangeMax: '999' },
  { firstDigits: '2', operators: '["÷","×"]', secondType: 'fixed', secondFixed: '8' },
  { firstDigits: '1', operators: '["-"]', secondType: 'digits', secondDigits: '4' },
  { powerType: 'true', baseDigits: '3', powerModes: '["square","cube"]', rangeType: 'digits' },
  { powerType: 'true', baseMin: '3', baseMax: '30', powerModes: '["cube","square"]', rangeType: 'range' }
];
let seed;
Math.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
function hashOf(inputs) {
  let hash = 2166136261;
  for (const input of inputs) for (let i = 0; i < input.length; ++i) {
    hash = Math.imul(hash ^ input.charCodeAt(i), 16777619);
  }
  return hash >>> 0;
}
const expected = configurations.map(config => {
  seed = 938;
  const instance = {
    ...page, data: structuredClone(page.data),
    setData(values) { Object.assign(this.data, values); },
    Timer() { return 0; }
  };
  instance.onLoad({ ...config, tixing: 'test' });
  const values = [];
  for (let i = 0; i < 128; ++i) {
    if (i > 0) instance.init(instance.data.tihao);
    const {tihao, canshu1, canshu2, canshu3, canshu4, operator, correctAnswer} = instance.data;
    const judgments = [correctAnswer, correctAnswer * .95, correctAnswer * .97, correctAnswer * .99,
      correctAnswer * 1.01, correctAnswer * 1.03, correctAnswer * 1.05, correctAnswer + 1, ''].map(value => {
      instance.data.answer = String(value);
      return instance.answerNormal() ? '1' : '0';
    }).join('');
    values.push([tihao,canshu1,canshu2,canshu3,canshu4,operator,instance.data.daan,judgments].join('|') + '\n');
  }
  return hashOf(values);
});
const realDate = Date;
process.env.TZ = 'UTC';
const start = Date.UTC(2025, 0, 2, 3, 4, 5);
let now = start;
global.Date = class extends realDate {
  constructor(...args) { super(...(args.length ? args : [now])); }
  static now() { return now; }
};
const sessions = [];
for (const [index, back] of [[1,0], [5,0], [17,0], [18,0], [21,0], [1,1], [17,2]]) {
  const storage = new Map();
  global.wx = {
    ...global.wx, showModal() {},
    getStorage({key,success,fail}) { if (storage.has(key)) success({data:storage.get(key)}); else fail(); },
    setStorage({key,data,success}) { storage.set(key,data); success?.(); }
  };
  seed = 938;
  now = start;
  const instance = {
    ...page, data: structuredClone(page.data), setData(values) { Object.assign(this.data, values); }, Timer() { return 0; }
  };
  const config = configurations[index];
  const title = index === 21 ? '混合幂次' : index === 18 ? '3位数+-×÷10~999' : index === 5 ? '三位数除一位数' : index === 17 ? '三位数除以四位数' : '三位数加法';
  instance.onLoad({...config, tixing:title, mode: back ? back+'-back' : 'normal'});
  const questions = [];
  for (let step = 0; step < 10 + back; ++step) {
    questions.push(instance.data.correctAnswer);
    const target = questions[step - back] ?? 0;
    const numeric = (index === 17 ? target * 100 : target);
    instance.data.answer = step < back ? '' : step % 4 === 3 ? '' : step % 4 === 2 ? '0' : String(numeric);
    now += 1151;
    const seconds = Math.floor((now-start)/1000);
    instance.data.time = '0:0:' + seconds;
    instance.click({currentTarget:{id:'enter',dataset:{tihao:instance.data.tihao}}});
  }
  const record = JSON.parse(storage.get('quiz_histories'))[0];
  sessions.push(JSON.stringify(record));
}
const pkCases = [];
for (const [title, tihao, tolerance, answer, inputs] of [
  ['三位数加法',2,null,100,['100.00009','100.0001','100','']],
  ['乘法估算',15,.05,200,['190','210','189.999','210.001']],
  ['三位数除以四位数',18,.03,.125,['12.5','12.1','12.8','0']],
  ['自定义',0,.03,0,['0','-1','0.001','']],
]) {
  now = start;
  const storage = new Map();
  global.wx = {...global.wx,getStorageSync:key=>storage.get(key),setStorageSync:(key,value)=>storage.set(key,value)};
  const questions = inputs.map(()=>({question:'20 × 10',correctAnswer:answer,tihao}));
  const source = {pkId:'pk_123',tixing:title,tihao,errorRange:tolerance,questions,
    originalHistory:{accuracy:50,timeTaken:'0:0:4',tishu:4,duishu:2,questions:questions.map(q=>({...q,isCorrect:true,userAnswer:q.correctAnswer}))}};
  const instance = {...page,data:structuredClone(page.data),setData(values){Object.assign(this.data,values);},Timer(){return 0;}};
  instance.onLoad({pkData:encodeURIComponent(JSON.stringify(source))});
  instance.startPK();
  inputs.forEach((value,i)=> {
    instance.data.answer=value; instance.data.time='0:0:'+(i+1);
    instance.click({currentTarget:{id:'enter',dataset:{tihao:instance.data.tihao}}});
  });
  pkCases.push(JSON.stringify({source,inputs,result:instance.data.pkResultText,records:storage.get('pk_records')}));
}
global.Date = realDate;
require('../../miniProgram/pages/choose/choose.js');
const worksheet = page.data.array.map((entry,id) => {
  seed=938;
  const instance = {...page,data:{...page.data,id}};
  const rows=Array.from({length:128},()=>{
    const q=instance.generateQuestion();
    return q.text+'|'+q.answer+'\n';
  });
  return hashOf(rows);
});
const output = fileURLToPath(new URL('../../shared/src/commonTest/kotlin/astraploy/arithmetic/ArithmeticOracle.kt', import.meta.url));
const source = `package astraploy.arithmetic

// Generated by node tests/parity/arithmetic.mjs --write from the unmodified v93 Page.
internal val arithmeticOracle = listOf(
    ${expected.map(value => value + 'L').join(',\n    ')}
)
internal val arithmeticSessionOracle = listOf(
    ${sessions.map(value => '"""' + value + '"""').join(',\n    ')}
)
internal val arithmeticWorksheet = listOf(${worksheet.map(value => value + 'L').join(', ')})
internal val arithmeticChallenges = listOf(
    ${pkCases.map(value => '"""' + value + '"""').join(',\n    ')}
)
`;
console.log = log;
if (process.argv.includes('--write')) fs.writeFileSync(output, source);
else assert.equal(fs.readFileSync(output, 'utf8'), source, 'Regenerate the oracle only after reviewing the v93 source baseline');
console.log(`${expected.length} configurations × 128 questions × 9 answers recovered from v93`);
