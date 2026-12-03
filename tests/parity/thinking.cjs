// Run against the original Page/module objects. Keep only the values visible to practice logic.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../../miniProgram");
function origin(name, random, mocks = {}) {
  const module = { exports: {} };
  let page;
  const context = {
    module, Page(value) { page = value; }, getApp() { return {}; },
    require(id) { return mocks[id] || (/helpers/.test(id) ? require(path.resolve(root, path.dirname(name), id)) : {}); },
    Math: Object.assign(Object.create(Math), {random}), console: {log(){}, error(){}},
    wx: { getStorageSync() { return ""; } }, setTimeout(f) { f(); }, setInterval() {}
  };
  vm.runInNewContext(fs.readFileSync(path.join(root,name),"utf8"),context);
  if (!page) return module.exports;
  page.setData = patch => Object.assign(page.data, patch);
  return page;
}
function sample(kind, seed) {
  let state = Math.imul(seed + 1, 2654435761) >>> 0, calls = 0;
  const random = () => { calls++; state = (Math.imul(state,1664525) + 1013904223) >>> 0; return state/4294967296; };
  const util = origin("32B96E35C550F3DF54DF06328543B0B6.js",random);
  let result;
  if (kind === "guess") {
    const p = origin("pages/guessnum/game/game.js",random);
    p.initData(); result = [p.data.guess, p.jdResult("1234"), p.jdResult("5678"), p.jdResult(p.data.guess)];
  } else if (kind === "schulte") {
    const p = origin("pages/game/game.js",random), side = 3 + seed % 7;
    result = [p.shuffle(Array.from({length:side*side},(_,i)=>i+1)).join(",")];
  } else if (kind === "character") {
    const p = origin("pages/youxi/zhaocha/zhaocha.js",random), side = 6 + seed % 7;
    const pair=p.getRandomChars(); const pos=p.generateHiddenPosition(side);
    result = [pair.join(""),pos.row*side+pos.col];
  } else if (kind === "memory") {
    const size = [9,9,16,16,25,25,36][seed%7];
    const p = origin("pages/youxi/immediate/game/game.js",random,{"../../../../32B96E35C550F3DF54DF06328543B0B6.js":util});
    p.level={size,sort:[1,3,5,6].includes(seed%7)}; p.setInter=()=>{}; p.initData();
    result = [p.data.answer.join(","),p.data.initdata.join(",")];
  } else if (kind === "rolling") {
    const colors = origin("6CF61956C550F3DF0A90715157E2B0B6.js",random);
    const p=origin("pages/youxi/memory/game/game.js",random,{
      "../../../../32B96E35C550F3DF54DF06328543B0B6.js":util,"../../../../6CF61956C550F3DF0A90715157E2B0B6.js":colors
    });
    p.setTime=()=>{};p.initData();
    for(let n=1;n<=23;n++)p.selNum({currentTarget:{dataset:{num:n,index:p.data.list.indexOf(n)}}});
    result=[p.data.list.join(","),p.data.min];
  } else if (kind === "lightning") {
    const p=origin("pages/youxi/lightning/lightning.js",random);
    p.data.level=seed%9+1;
    for(let i=0;i<10;i++)p.generateNextNumber();
    p.showAnswerInput();
    const left=p.data.level<7?p.data.numbers:p.data.leftNumbers;
    result=[left.join(","),p.data.rightNumbers.join(","),p.data.level<7?p.data.correctSum:p.data.correctLeftSum,p.data.correctRightSum];
  } else if (kind === "twentyFour") {
    const p=origin("pages/twentyfour/index.js",random); const q=p.getRandNum(seed%2?"hard":"normal");
    result=[q.nums.join(","),q.answer];
  } else if (kind === "sudoku") {
    const p=origin("BD655946C550F3DFDB033141EB03B0B6.js",random), q=p.initLayout(seed%4+1);
    result=[q.layout.join(""),q.resetData.join(""),q.index];
  }
  return [calls,...result].join("|");
}
const cases={guess:64,schulte:64,character:64,memory:64,rolling:64,lightning:72,twentyFour:32,sudoku:8};
for (const [kind,count] of Object.entries(cases)) {
  let hash=0;
  for(let i=0;i<count;i++) {
    const value = sample(kind,i);
    if(process.argv.includes("--rows")) console.log(kind,i,value);
    for(let j=0;j<value.length;j++)hash=(Math.imul(hash,31)+value.charCodeAt(j))|0;
  }
  console.log(kind,count,hash);
}
