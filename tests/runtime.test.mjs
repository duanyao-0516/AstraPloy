import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const runtimePath = path.join(root, "app/src/main/assets/www/runtime.js");
function loadCore() {
  assert.ok(fs.existsSync(runtimePath), "The page runtime is available");
  const scope = { window: {}, URLSearchParams };
  vm.runInNewContext(fs.readFileSync(runtimePath, "utf8"), scope);
  return scope.window.AstraRuntime;
}

test("module imports resolve route-relative, explicit root and Babel helper paths", () => {
  const { createModuleLoader } = loadCore();
  const registrations = [];
  const modules = {
    "pages/nested/index.js": (require, module) => {
      module.exports = require("../../number") + require("@babel/runtime/helper");
      registrations.push(module.exports);
    },
    "number.js": (require, module) => { module.exports = 40; },
    "@babel/runtime/helper.js": (require, module) => { module.exports = 2; },
  };
  const load = createModuleLoader(modules);
  assert.equal(load("pages/nested/index"), 42);
  assert.equal(load("/pages/nested/index"), 42);
  assert.deepEqual(registrations, [42]);
});

test("mini program packages resolve the archived KaTeX dependency by package name", () => {
  const { createModuleLoader } = loadCore();
  const load = createModuleLoader({
    "pages/analysis/index.js": (require, module) => {
      module.exports = require("@rojer/katex-mini");
    },
    "miniprogram_npm/@rojer/katex-mini/index.js": (require, module) => {
      module.exports = require("katex");
    },
    "miniprogram_npm/katex/index.js": (require, module) => {
      module.exports = "formula";
    },
  });
  assert.equal(load("pages/analysis/index"), "formula");
});

test("setData applies nested changes without replacing sibling fields", () => {
  const { applyData } = loadCore();
  const data = { items: [{ text: "before", score: 3 }], style: "day" };
  applyData(data, { "items[0].text": "after", "items[1].score": 5 });
  assert.deepEqual(JSON.parse(JSON.stringify(data)), {
    items: [{ text: "after", score: 3 }, { score: 5 }], style: "day",
  });
});

test("the original PK parser receives its percent-encoded payload", () => {
  const { splitRoute } = loadCore();
  const payload = { title: "5% 估算", questions: [] };
  const encoded = encodeURIComponent(JSON.stringify(payload));
  const route = splitRoute("/pages/calc/calc?pkData=" + encoded + "&mode=1-back");
  assert.equal(route.path, "pages/calc/calc");
  assert.deepEqual(JSON.parse(decodeURIComponent(route.options.pkData)), payload);
  assert.equal(route.options.mode, "1-back");
});

test("an unloaded practice cancels delayed work and pending intervals", () => {
  const { createTimerScope } = loadCore();
  const first = { alive: true };
  const second = { alive: true };
  let active = first;
  let next = 0;
  const jobs = new Map();
  const scheduler = {
    setTimeout(callback) { jobs.set(++next, callback); return next; },
    setInterval(callback) { jobs.set(++next, callback); return next; },
    clearTimeout(id) { jobs.delete(id); },
    clearInterval(id) { jobs.delete(id); },
  };
  const scope = createTimerScope(() => active, scheduler);
  let called = 0;
  scope.setTimeout(() => { scope.setInterval(() => called++, 33); }, 3000);
  scope.setInterval(() => called++, 1000);
  active = second;
  scope.setTimeout(() => called++, 50);
  first.alive = false;
  scope.dispose(first);
  for (const callback of jobs.values()) callback();
  assert.equal(called, 1);
});

test("external PK requires a valid original history and numerical answer", () => {
  const { validChallenge } = loadCore();
  const encode = payload => encodeURIComponent(JSON.stringify(payload));
  const record = {
    pkId: "pk_123",
    tixing: "三位数加法",
    tihao: 2,
    originalHistory: { accuracy: 100, timeTaken: "0:0:5" },
    questions: [{ question: "123 + 456", correctAnswer: 579 }],
  };
  assert.equal(validChallenge(encode(record)), true);
  assert.equal(validChallenge(encode({ ...record, originalHistory: null })), false);
  assert.equal(validChallenge(encode({
    ...record, questions: [{ question: "123 + 456", correctAnswer: "579" }],
  })), false);
});

test("asset bundle contains all four original practice routes and their logic", () => {
  const script = path.join(root, "scripts/bundle-mini.py");
  assert.ok(fs.existsSync(script), "The archive bundle task is available");
  const output = fs.mkdtempSync(path.join(os.tmpdir(), "astra-bundle-"));
  try {
    execFileSync("python3", [script, "--input", path.join(root, "miniProgram"), "--output", output]);
    const scope = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(output, "mini-source.js"), "utf8"), scope);
    const source = scope.window.MiniProgramSource;
    for (const route of [
      "pages/choose/choose", "pages/ziliao/ziliao", "pages/youxi/youxi",
      "package-shutui/pages/shutui/index",
    ]) {
      assert.ok(source.routes.includes(route), route);
      assert.ok(source.templates[route + ".wxml"], route);
      assert.equal(typeof source.modules[route + ".js"], "function");
    }
    assert.ok(fs.existsSync(path.join(output, "mini/images/caogao.png")));
  } finally {
    fs.rmSync(output, { recursive: true, force: true });
  }
});
