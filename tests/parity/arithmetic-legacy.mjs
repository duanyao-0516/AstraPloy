import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
let page;
global.Page=x=>page=x;
global.getApp=()=>({globalData:{gtotal:10}});
const log=console.log; console.log=()=>{};
const epoch=Date.UTC(2025,0,2,3,4,5);
const realDate=Date;
process.env.TZ='UTC';
let now=epoch;
global.Date=class extends realDate {
  constructor(...args){super(...(args.length ? args : [now]));}
  static now(){return now;}
  toLocaleString(){return 'fixture-local';}
};
const values=[];
for(const [name,cases] of [
  ['calcnback/calc',[[3,'1-back'],[6,'2-back'],[18,'1-back'],[18,'2-back']]],
  ['customcalc/customcalc',[[0,'normal'],[0,'1-back'],[0,'2-back']]]
]){
 require('../../miniProgram/pages/'+name+'.js');
 for(const [kind,mode] of cases){
   let seed=938, nowOffset=0;
   now=epoch;
   Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const storage=new Map();
   if(mode==='2-back') storage.set('quiz_histories','[]');
   global.wx={
     getStorageSync:key=>storage.get(key), getSystemInfo(){},showToast(){},showModal(){},
     getStorage({key,success,fail}){if(storage.has(key))success({data:storage.get(key)});else fail();},
     setStorage({key,data}){storage.set(key,data);}
   };
   const instance={...page,data:structuredClone(page.data),setData(values){Object.assign(this.data,values);},Timer(){return 0;}};
   const params=kind?{tihao:String(kind),tixing:'旧版',mode}:{firstDigits:'2',operators:'["+","-","×","÷"]',secondType:'digits',secondDigits:'2',tixing:'旧版',mode};
   instance.onLoad(params);
   let iterations=0;
   const sequence=[];
   const depth=mode==='2-back'?2:mode==='1-back'?1:0;
   const trace=[];
   while(!storage.has('quiz_histories') || storage.get('quiz_histories')==='[]'){
     if(iterations++>15)throw Error('session did not finish');
     const d=instance.data;
     sequence.push(d.correctAnswer);
     const previous=sequence[iterations-1-depth]??0;
     d.answer=iterations%3===0?'':Number(previous).toFixed(2);
     trace.push([String(d.canshu1),d.operator,String(d.canshu2),d.answer]);
     now=epoch+(++nowOffset)*1000; d.time='0:0:'+nowOffset;
     instance.click({currentTarget:{id:'enter',dataset:{tihao:kind}}});
   }
   values.push(JSON.stringify({params,trace,expected:JSON.parse(storage.get('quiz_histories')).at(-1)}));
 }
}
const file=new URL('../../shared/src/commonTest/kotlin/astraploy/arithmetic/LegacyArithmeticOracle.kt',import.meta.url);
const code=`package astraploy.arithmetic

// Replayed directly from both standalone v93 arithmetic pages.
internal val legacyArithmeticSessions = listOf(
    ${values.map(v=>'"""'+v+'"""').join(',\n    ')}
)
`;
if(process.argv.includes('--write'))fs.writeFileSync(file,code);else assert.equal(fs.readFileSync(file,'utf8'),code);
log('7 legacy 1-back, 2-back and custom exercise sessions replayed');
