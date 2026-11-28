import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const shell = path.join(root, "app/src/main/assets/www");
const generated = fs.mkdtempSync(path.join(os.tmpdir(), "astra-web-test-"));
const mime = {
  ".js": "text/javascript", ".html": "text/html", ".css": "text/css",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".mp3": "audio/mpeg",
};
const testDependency = process.env.ASTRA_PLAYWRIGHT_MODULE;
const { chromium } = await import(testDependency ? pathToFileURL(testDependency).href : "playwright-core");
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  const relative = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const base = relative === "mini-source.js" || relative.startsWith("mini/") ? generated : shell;
  const target = path.resolve(base, relative);
  if (!target.startsWith(base + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.setHeader("Content-Type", mime[path.extname(target)] ?? "application/octet-stream");
  fs.createReadStream(target).pipe(response);
});
let browser;
try {
  execFileSync("python3", ["scripts/bundle-mini.py", "--input", "miniProgram", "--output", generated], { cwd: root });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  browser = await chromium.launch({
    executablePath: process.env.ASTRA_CHROME_PATH,
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 393, height: 818 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
  });
  const faults = [];
  page.on("pageerror", error => {
    faults.push(error.message);
    if (process.env.ASTRA_BROWSER_LOG) console.error("[page]", error.stack);
  });
  page.on("console", message => {
    if (message.type() === "error" && process.env.ASTRA_BROWSER_LOG) console.error("[browser]", message.text());
  });
  page.setDefaultTimeout(6500);
  await page.goto("http://127.0.0.1:" + server.address().port);
  const state = () => page.evaluate(() => window.AstraPloy.inspect().page?.data);
  const route = (name) => page.waitForFunction(
    route => window.AstraPloy?.inspect?.().route === route, name,
  );
  const text = (value) => page.getByText(value, { exact: true }).filter({ visible: true }).first();
  const tap = (value) => text(value).tap();
  const home = () => page.evaluate(() => window.AstraPloy.inspect().navigate("/pages/home/home", "reLaunch"));
  const openAt = (target) => page.evaluate(
    target => window.AstraPloy.inspect().navigate(target), target,
  );
  const selectedFlows = process.env.ASTRA_FLOWS?.split(",");
  const verify = async (name, callback) => {
    if (selectedFlows && !selectedFlows.some(prefix => name.startsWith(prefix))) return;
    await callback();
    console.log("PASS " + name);
    if (process.env.ASTRA_SCREENSHOTS) await page.screenshot({
      path: path.join(process.env.ASTRA_SCREENSHOTS, name + ".png"),
    });
  };

  await route("pages/home/home");
  await verify("01-practice-home", async () => {
    for (const title of ["基础计算练习", "资料分析专项", "思维能力训练", "数字推理训练"]) {
      assert.ok(await text(title).isVisible(), title);
    }
  });
  await verify("02-arithmetic", async () => {
    await tap("基础计算练习");
    await route("pages/choose/choose");
    await tap("三位数加法");
    await tap("开始练习");
    await route("pages/calc/calc");
    const total = Number((await state()).total);
    for (let question = 1; question <= total; question++) {
      const { canshu1, canshu2, num } = await state();
      const answer = Number(canshu1) + Number(canshu2);
      assert.ok(answer > 100);
      for (const digit of String(answer)) await page.locator('.astra-page:visible .keyboard-item[id="' + digit + '"]').first().tap();
      assert.equal(Number((await state()).answer), answer);
      await page.locator(".astra-page:visible .keyboard-item#enter").first().tap();
      await page.waitForFunction(
        before => Number(window.AstraPloy.inspect().page.data.num) > Number(before), num,
      );
    }
    await page.waitForFunction(() => Boolean(wx.getStorageSync("quiz_histories")));
    const history = await page.evaluate(() => JSON.parse(wx.getStorageSync("quiz_histories")).at(-1));
    assert.equal(history.tishu, total);
    assert.equal(history.accuracy, 100);
    await page.getByRole("dialog", { name: "练习结果" }).getByRole("button", { name: "返回" }).tap();
    await route("pages/choose/choose");
  });
  await home();
  await verify("03-data-analysis", async () => {
    await tap("资料分析专项");
    await tap("实战题");
    await route("pages/ziliao/xuanze/index/index");
    await tap("开始答题");
    await route("pages/ziliao/xuanze/problem/index");
    const { list } = await state();
    assert.ok(list.length > 0);
    await page.locator(".astra-page:visible .radioItem:visible").nth(list[0].answerIndex).tap();
    await page.waitForFunction(() => window.AstraPloy.inspect().page.data.swipeIndex === 1);
    await tap("提交练习");
    await tap("确定");
    await route("pages/ziliao/xuanze/result/index");
    assert.equal((await state()).correct, 1);
    assert.equal(await page.evaluate(() => wx.getStorageSync("listData").at(-1).correct), 1);
    await page.locator("#astra-back").tap();
    await route("pages/ziliao/xuanze/index/index");
    await tap("练习历史");
    await route("pages/ziliao/xuanze/history/index");
    assert.equal((await state()).dadui, 1);
    await tap("详情");
    await route("pages/ziliao/xuanze/history/detail/index");
    assert.equal((await state()).correct, 1);
  });
  await home();
  await verify("04-thinking", async () => {
    await tap("思维能力训练");
    await route("pages/youxi/youxi");
    for (const choice of ["舒尔特方格", "滚动舒尔特", "文字找茬", "数独", "猜数字", "24点", "瞬间记忆", "闪电心算", "斯特鲁普", "图形旋转"]) {
      assert.ok(await text(choice).isVisible(), choice);
    }
    await tap("舒尔特方格");
    await route("pages/index/index");
    if (await text("开始训练").isVisible()) await tap("开始训练");
    await tap("3×3");
    await route("pages/game/game");
    for (let index = 1; index <= 9; index++) {
      await page.locator(".astra-page:visible .grid-cell").getByText(String(index), { exact: true }).tap();
    }
    assert.equal((await state()).endGame, true);
    assert.ok((await state()).score.best !== -1);
  });
  await home();
  await verify("05-number-reasoning", async () => {
    await tap("数字推理训练");
    await route("package-shutui/pages/shutui/index");
    await page.locator(".astra-page:visible .primary-button").tap();
    await route("package-shutui/pages/shutui/unified/unified");
    const { correctAnswer, options } = await state();
    const answer = options.findIndex(option => option == correctAnswer);
    assert.ok(answer >= 0);
    await page.locator(".astra-page:visible .option-item").nth(answer).tap();
    await tap("确认答案");
    assert.equal((await state()).hasSubmitted, true);
  });
  if (process.env.ASTRA_ROUTE_SWEEP) {
    const routes = await page.evaluate(() => window.MiniProgramSource.routes);
    const requiresContext = new Set([
      "pages/customcalc/customcalc", "pages/twentyfour/success",
      "pages/ziliao/xuanze/problem/index", "pages/ziliao/xuanze/result/index",
      "pages/ziliao/xuanze/history/detail/index",
    ]);
    const direct = routes.filter(candidate => !requiresContext.has(candidate));
    for (const candidate of direct) {
      await home();
      await openAt("/" + candidate);
      await page.waitForTimeout(40);
    }
    console.log("VISITED " + direct.length + " standalone archive routes");
  }
  const runtimeErrors = await page.evaluate(() => window.AstraPloy.inspect().errors);
  assert.deepEqual(faults, []);
  assert.deepEqual(runtimeErrors, []);
} finally {
  await browser?.close();
  server.close();
  fs.rmSync(generated, { recursive: true, force: true });
}
