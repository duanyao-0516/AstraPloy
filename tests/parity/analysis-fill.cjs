// Prints expected fill-in fingerprints from the archived v93 page implementations.
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const base = path.resolve(__dirname, "../../miniProgram/pages/ziliao");
const modules = [
  ["BASE","calc"],["INCREASE","zengliang"],["TO_PERCENT","baihuafen"],["TO_FRACTION","fenhuabai"],
  ["COMPARE_INCREASE","bidaxiao/bidaxiao","zengliang"],["COMPARE_BASE","bidaxiao/bidaxiao","jiqi"],["YEAR_RATE","column"],
  ["SMALL_FRACTION","fenshu/fenshu","fenshu_lt"],["LARGE_FRACTION","fenshu/fenshu","fenshu_gt"],
  ["PAST_SHARE","fenshu/fenshu","jiqibizhong"],["COMPARE_FRACTION","bidaxiao/bidaxiao","fenshu"],["AVG","pingjunshu"],
];
for (const [type, file, subtype] of modules) {
  const code = fs.readFileSync(path.join(base, file + ".js"), "utf8");
  let state = 0, draws = 0, page, record, hash = 0x811c9dc5;
  const math = Object.create(Math);
  math.random = () => { draws++; state = (Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296; };
  const context = vm.createContext({ Math:math, getApp(){}, Page(v) { page = v; }, wx:{getStorageSync:()=>false,showModal(){},showToast(){}},
    require(name) { if(name.includes("defineProperty"))return (obj,k,v)=>Object.assign(obj,{[k]:v});if(name.includes("objectSpread2"))return Object.assign;return function() {}; }, capture(v){ record = v; }, console:{warn(){}, error(){}, log(){}} });
  vm.runInContext("const push=Array.prototype.push; Array.prototype.push=function(...items){for(const v of items)if(v&&Object.hasOwn(v,'p'))capture(v);return push.apply(this,items)}",context);
  vm.runInContext(code,context);
  page.setData = v=>Object.assign(page.data,v);
  for(let seed = 0;seed < 64;seed++) {
    state = Math.imul(seed,2654435761)>>>0; draws = 0;
    if(subtype)page.data.questionType=subtype;
    page.data.errorRate=type==="PAST_SHARE"?3:2;
    if(page.suiji)page.suiji(); else page.init();
    const comparison = type.startsWith("COMPARE");
    page.data.answer="0"; page.answer();
    const answer=Number(page.data.daan.replace?.("1/","") ?? page.data.daan);
    const inputs=comparison?["<",">","?"]:["", "0", ...[0.969,0.97,0.98,0.99,1,1.01,1.02,1.03,1.031].map(v=>String(Math.round(Math.abs(answer)*v*100000)/100000))];
    for(const input of inputs){
      page.data.answer=input;page.data.daxiao=input;const ok=page.answer();
      const normalized=JSON.parse(JSON.stringify(record));
      const values=Object.keys(normalized).sort().map(k=>k+"="+normalized[k]).join("|");
      const line=[input,ok,values,draws].join("\x1f");
      if(process.argv.includes("--records"))console.log(line);
      for(let j=0;j<line.length;j++) hash=Math.imul(hash^line.charCodeAt(j),16777619)>>>0;
    }
  }
  if(!process.argv.includes("--records"))console.log(type,hash.toString(16).padStart(8,"0"));
}
