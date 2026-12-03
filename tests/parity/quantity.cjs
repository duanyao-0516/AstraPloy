// Runs all public, reachable generator categories (including the v93 missing method).
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const math = Object.create(Math);
let page, state, draws;
math.random = () => { draws++; state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296; };
const pathToPage = path.resolve(__dirname, "../../miniProgram/pages/quantity/permutation/index.js");
vm.runInNewContext(fs.readFileSync(pathToPage,"utf8"), {Math:math,Page(v){page=v;},require(name) {
  if(name.includes("toConsumableArray"))return v=>Array.from(v);
  if(name.includes("createForOfIteratorHelper"))return array=>{let i=0;return {s(){},n(){return i>=array.length?{done:true}:{done:false,value:array[i++]};},e(e){throw e;},f(){}}};
}});
page.setData=v=>Object.assign(page.data,v);
const types=["basicPermutation","basicCombination","circularPermutation","repeatedPermutation","averageGrouping","fixedPositionPermutation","nonadjacent","coloringProblem","derangement","dutyArrangement","pathCounting","multisetPermutation","combinedProblem","batch"];
for(const type of types){
 let hash=0x811c9dc5;
 for(let seed=0;seed<128;seed++){
   state=Math.imul(seed,2654435761)>>>0;draws=0;let record;
   try{
     const qs=type==="batch"?(page.generateProblems(),page.data.problems):[page.generateProblemByType(type)];
     record=qs.map(q=>[q.type,q.content,...q.options,q.correctOption,q.explanation,q.hint].join("\x1f")).join("\x1e");
   } catch(error) {if(!error.message.includes("generateFixedPositionProblem"))throw error;record="missing fixed position";}
   record=(record+"\x1f"+draws).replaceAll("\n","\\n");
   if(process.argv.includes("--records"))console.log(record);
   for(let i=0;i<record.length;i++)hash=Math.imul(hash^record.charCodeAt(i),16777619)>>>0;
 }
 if(!process.argv.includes("--records"))console.log(type,hash.toString(16).padStart(8,"0"));
}
