// Run with Node 24 (same short-array sort as the archived Android WebView) to regenerate the v93 reference fingerprints used by AnalysisParityTest.
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
let comparisons = 0;
[0,1,2,3,4,5].sort(() => { comparisons++; return 1; });
if (comparisons !== 5) throw new Error("This oracle needs the v93 Android WebView sort order. Run with Node 24.");
const root = path.resolve(__dirname, "../..");
const code = fs.readFileSync(path.join(root, "miniProgram/pages/ziliao/xuanze/problem/index.js"), "utf8");
const types = ["随机", "基期量", "基期差", "增长量", "增长率", "间隔增长率", "平均数增长率", "混合增长率", "差值增长率", "年均增长率", "本期比重", "基期比重", "两期比重差", "部分量", "平均值", "增长贡献率", "拉动增长"];
const math = Object.create(Math);
let page;
vm.runInNewContext(code, {
  Math: math, wx: { getStorageSync: () => "" }, Page(value) { page = value; },
  require(name) {
    if (name.includes("defineProperty")) return (obj, key, val) => Object.assign(obj, { [key]: val });
    if (name === "@rojer/katex-mini") return () => null;
    throw new Error(name);
  },
});
function reference(seed, type, difficulty) {
  let state = seed, draws = 0;
  math.random = () => { draws++; state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; };
  const actual = type === "随机" ? types[1 + page.getRandom(0, 15)] : type;
  const q = page.getDataByType(actual, difficulty);
  return [q.name, q.timu, q.wenti, q.formulaLatex, q.answerIndex, ...q.selectData, q.tishi,
    (q.table || []).map(r => [r.id, r.name, r.date, r.address].join(",")).join("|"), draws].join("\x1f").replaceAll("\n","\\n");
}
for (const type of types) {
  let hash = 0x811c9dc5;
  for (const difficulty of ["简单", "一般", "困难"]) {
    for (let seed = 0; seed < 128; seed++) {
      const record = reference(Math.imul(seed, 2654435761) >>> 0, type, difficulty);
      if (process.argv.includes("--records")) console.log(record);
      for (let i = 0; i < record.length; i++) hash = Math.imul(hash ^ record.charCodeAt(i), 16777619) >>> 0;
    }
  }
  if (!process.argv.includes("--records")) console.log(type, hash.toString(16).padStart(8, "0"));
}

