// Run the random and custom v93 worksheets and their actual score calculator.
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const source = fs.readFileSync(path.resolve(__dirname,"../../miniProgram/pages/suiji/suiji.js"),"utf8");
const math = Object.create(Math);
let page,state,draws;
math.random=()=>{draws++;state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
vm.runInNewContext(source,{Math:math,Page(v){page=v;},getApp(){},require(name){return name.includes("typeof")?v=>typeof v:()=>{};},console:{log(){},error(){}}});
page.setData=v=>Object.assign(page.data,v);
const fields=["A1a","B1b","AA1a","BB1b","AB","A1aB1b","ABab1a","ABab1b","AB1","BA1","abab","ABr3","BAr4"];
let hash=0x811c9dc5;
for(let seed=0;seed<128;seed++){
 state=Math.imul(seed,2654435761)>>>0;draws=0;
 page.generateRandomData();
 const answers=fields.map(k=>page.data[k]);
 fields.forEach((k,i)=>{const suffix=k==="abab"?"Abab":k; page.data["user"+suffix]=["",answers[i],"0"][i%3];});
 const score=page.calculateScore();
 page.data.currentTab=1;page.data.customA=String(seed*19);page.data.customB=String(seed*21);page.data.customR1=String((seed-50)/10);page.data.customR2=String((seed-63)/10);page.reflashData();
 const custom=fields.map(k=>page.data["custom"+(k==="abab"?"Abab":k)]);
 const line=[page.data.A,page.data.B,page.data.aPer,page.data.bPer,...answers,score,page.data.totalCount,...custom,draws].join("|");
 if(process.argv.includes("--records"))console.log(line);
 for(let j=0;j<line.length;j++)hash=Math.imul(hash^line.charCodeAt(j),16777619)>>>0;
}
if(!process.argv.includes("--records"))console.log(hash.toString(16).padStart(8,"0"));
