(() => {
  "use strict";

  const home = "pages/home/home";
  const calculation = "pages/calc/calc";
  const shareEntries = new Set([
    home, "pages/choose/choose", "pages/index/index", "pages/youxi/youxi",
    "pages/ziliao/ziliao", "pages/ziliao/xuanze/index/index",
    "package-shutui/pages/shutui/index", "pages/tomato/index/index",
  ]);
  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

  function normalize(request) {
    const parts = [];
    for (const part of request.split("/")) {
      if (part === "..") parts.pop();
      else if (part && part !== ".") parts.push(part);
    }
    return parts.join("/");
  }

  function createModuleLoader(modules, timers = globalThis) {
    const loaded = new Map();
    function load(request, origin = "") {
      const slash = origin.lastIndexOf("/");
      const directory = slash === -1 ? "" : origin.slice(0, slash);
      const local = normalize(request.startsWith("/") ? request :
        [directory, request].filter(Boolean).join("/"));
      const candidates = [local];
      if (!request.startsWith(".")) {
        candidates.push(normalize(request), normalize("miniprogram_npm/" + request));
      }
      const names = candidates.flatMap(name => [name, name + ".js", name + "/index.js"]);
      const name = names.find(key => hasOwn(modules, key));
      if (!name) throw new Error(`Module ${request} requested by ${origin || "the loader"} is missing`);
      if (loaded.has(name)) return loaded.get(name).exports;
      const module = { exports: {} };
      loaded.set(name, module);
      try {
        modules[name](dependency => load(dependency, name), module, module.exports,
          name, name.slice(0, name.lastIndexOf("/")),
          timers.setTimeout, timers.clearTimeout, timers.setInterval, timers.clearInterval);
      } catch (error) {
        loaded.delete(name);
        throw error;
      }
      return module.exports;
    }
    return load;
  }

  function createTimerScope(activeEntry, scheduler = globalThis) {
    const pending = new Map();
    let scheduledOwner;

    function run(owner, callback) {
      const previous = scheduledOwner;
      scheduledOwner = owner;
      try {
        return callback();
      } finally {
        scheduledOwner = previous;
      }
    }

    function schedule(repeating, callback, delay, args) {
      const owner = scheduledOwner || activeEntry();
      if (owner?.alive === false) return 0;
      const handler = () => {
        if (!repeating) pending.delete(id);
        if (owner?.alive !== false) run(owner, () => callback(...args));
      };
      const id = repeating ? scheduler.setInterval(handler, delay) : scheduler.setTimeout(handler, delay);
      if (owner) pending.set(id, { owner, repeating });
      return id;
    }

    function cancel(id, repeating) {
      pending.delete(id);
      if (repeating) scheduler.clearInterval(id);
      else scheduler.clearTimeout(id);
    }

    return {
      setTimeout: (callback, delay, ...args) => schedule(false, callback, delay, args),
      setInterval: (callback, delay, ...args) => schedule(true, callback, delay, args),
      clearTimeout: id => cancel(id, false),
      clearInterval: id => cancel(id, true),
      run,
      dispose(owner) {
        for (const [id, timer] of pending) {
          if (timer.owner === owner) cancel(id, timer.repeating);
        }
      },
    };
  }

  function applyData(target, updates) {
    const forbidden = new Set(["__proto__", "constructor", "prototype"]);
    for (const [path, value] of Object.entries(updates || {})) {
      const keys = path.replace(/\[(\d+)\]/g, ".$1").split(".");
      if (keys.some(key => !key || forbidden.has(key))) continue;
      let destination = target;
      for (let index = 0; index < keys.length - 1; index++) {
        const key = keys[index];
        if (!destination[key] || typeof destination[key] !== "object") {
          destination[key] = /^\d+$/.test(keys[index + 1]) ? [] : {};
        }
        destination = destination[key];
      }
      destination[keys.at(-1)] = value;
    }
  }

  function cloneData(data) {
    return structuredClone(data ?? {});
  }

  function splitRoute(url, current = "") {
    const [target, ...query] = String(url ?? "").split("?");
    const slash = current.lastIndexOf("/");
    const directory = slash === -1 ? "" : current.slice(0, slash);
    const path = normalize(target.startsWith(".") ? directory + "/" + target : target);
    const raw = query.join("?");
    const options = Object.fromEntries(new URLSearchParams(raw));
    const encodedKey = {
      "pages/calc/calc": "pkData",
      "pages/game/game": "pk",
      "pages/ziliao/xuanze/result/index": "data",
      "pages/ziliao/xuanze/history/detail/index": "data",
    }[path];
    if (encodedKey) {
      const encodedOption = raw.split("&").find(part => part.startsWith(encodedKey + "="));
      if (encodedOption) options[encodedKey] = encodedOption.slice(encodedKey.length + 1);
    }
    return { path, options };
  }

  function validChallenge(encoded) {
    if (typeof encoded !== "string" || encoded.length > 128 * 1024) return false;
    let challenge;
    try {
      challenge = JSON.parse(decodeURIComponent(encoded));
    } catch {
      return false;
    }
    const history = challenge?.originalHistory;
    if (!history || typeof history !== "object" || Array.isArray(history)) return false;
    return typeof challenge.pkId === "string" && /^pk_[0-9]{1,16}$/.test(challenge.pkId)
      && typeof challenge.tixing === "string" && challenge.tixing.length <= 128
      && Number.isInteger(challenge.tihao) && challenge.tihao >= -1 && challenge.tihao <= 18
      && Number.isFinite(history.accuracy) && history.accuracy >= 0 && history.accuracy <= 100
      && typeof history.timeTaken === "string" && history.timeTaken.length <= 32
      && Array.isArray(challenge.questions) && challenge.questions.length > 0 && challenge.questions.length <= 100
      && challenge.questions.every(question => typeof question?.question === "string"
        && question.question.length > 0 && question.question.length <= 384
        && Number.isFinite(question.correctAnswer));
  }

  function boot(source) {
    const routes = new Set(source.routes);
    const entries = [];
    const timers = createTimerScope(() => entries.at(-1));
    const load = createModuleLoader(source.modules, timers);
    const definitions = new Map();
    const components = new Map();
    const appWindow = source.configs["app.json"].window || {};
    const tabBar = source.configs["app.json"].tabBar;
    const tabs = tabBar?.list || [];
    const tabPaths = new Set(tabs.map(tab => tab.pagePath));
    const stage = document.getElementById("astra-stage");
    const header = document.getElementById("astra-header");
    const heading = document.getElementById("astra-heading");
    const backButton = document.getElementById("astra-back");
    const menuButton = document.getElementById("astra-menu");
    const tabHost = document.getElementById("astra-tabs");
    const iconForTab = new Map();
    const errors = [];
    let registering = "";
    let app = {};
    let tabsVisible = true;

    const current = () => entries.at(-1);
    const invoke = (instance, method, ...args) => {
      try {
        return instance?.[method]?.(...args);
      } catch (error) {
        report(error, instance?.route + "." + method);
      }
    };

    function report(error, phase) {
      const message = `${phase}: ${error?.message || error}`;
      console.error(message, error);
      errors.push(message);
    }

    function withRegistration(path, registry) {
      if (!registry.has(path)) {
        const previous = registering;
        registering = path;
        try {
          load(path);
        } finally {
          registering = previous;
        }
      }
      return registry.get(path);
    }

    window.App = definition => { app = definition; };
    window.Page = definition => { definitions.set(registering, definition); };
    window.Component = definition => { components.set(registering, definition); };
    window.Behavior = definition => definition;
    window.getApp = () => app;
    window.getCurrentPages = () => entries.map(entry => entry.page);
    window.wx = window.createAstraWx({
      navigate,
      back: programBack,
      getPage: () => current()?.page,
      hasRoute: path => {
        const landing = normalize(path);
        return routes.has(landing) && (shareEntries.has(landing) || landing === calculation);
      },
      getRoot: () => current()?.view.element,
      setTitle: (title) => {
        if (current()) current().title = title === appWindow.navigationBarTitleText ? "星策" : title;
        updateShell();
      },
      setNavigationColor: ({ backgroundColor, frontColor }) => {
        const entry = current();
        if (entry) {
          entry.background = backgroundColor || entry.background;
          entry.foreground = frontColor || entry.foreground;
        }
        updateShell();
      },
      showTabBar: visible => {
        tabsVisible = visible;
        updateShell();
      },
      asset: name => "./mini/" + normalize(String(name ?? "")),
    });

    function updateShell() {
      const entry = current();
      if (!entry) return;
      header.hidden = entry.navigationStyle === "custom";
      heading.textContent = entry.title;
      header.style.background = entry.background;
      header.style.color = entry.foreground;
      backButton.hidden = entries.length < 2;
      const isTab = tabPaths.has(entry.path) && entries.length === 1;
      tabHost.hidden = !(isTab && tabsVisible);
      for (const [tab, { button, image }] of iconForTab) {
        const selected = entry.path === tab.pagePath;
        button.setAttribute("aria-current", selected ? "page" : "false");
        image.src = "./mini/" + (selected ? tab.selectedIconPath : tab.iconPath);
      }
      window.AstraAndroid?.applySystemBarColors?.(
        entry.navigationStyle === "custom" ? "#ffffff" : entry.background,
        isTab && tabsVisible ? tabBar.backgroundColor : "#ffffff",
      );
    }

    function createEntry(path, options) {
      const config = source.configs[path + ".json"] || {};
      const definition = withRegistration(path, definitions);
      if (!definition) throw new Error(`${path} did not register a page`);
      const page = Object.assign({}, definition, definition.methods, {
        data: cloneData(definition.data),
        route: path,
        options,
      });
      if (path === "pages/tomato/index/index" && typeof page.dingdong !== "function") {
        page.dingdong = sound => window.wx.__playLocalAudio?.(sound).catch(() => {});
      }
      const entry = {
        page, path, view: null, alive: true, frame: 0, callbacks: [],
        title: config.navigationBarTitleText && config.navigationBarTitleText !== appWindow.navigationBarTitleText
          ? config.navigationBarTitleText : "星策",
        background: config.navigationBarBackgroundColor || appWindow.navigationBarBackgroundColor || "#ffffff",
        foreground: (config.navigationBarTextStyle || appWindow.navigationBarTextStyle) === "white" ? "#ffffff" : "#000000",
        navigationStyle: config.navigationStyle || appWindow.navigationStyle,
      };

      function render() {
        if (!entry.alive) return;
        entry.frame = 0;
        try {
          entry.view.render();
        } catch (error) {
          report(error, entry.path + " view");
        }
        for (const callback of entry.callbacks.splice(0)) {
          try {
            callback.call(page);
          } catch (error) {
            report(error, entry.path + " setData completion");
          }
        }
      }

      page.__requestRender = () => {
        if (entry.alive && !entry.frame) entry.frame = requestAnimationFrame(render);
      };
      page.setData = (updates, callback) => {
        if (!entry.alive) return;
        applyData(page.data, updates);
        if (typeof callback === "function") entry.callbacks.push(callback);
        page.__requestRender();
      };
      page.createSelectorQuery = () => window.wx.createSelectorQuery().in(page);
      page.selectComponent = selector => entry.view?.selectComponent?.(selector) || null;
      entry.view = timers.run(entry, () => window.AstraView.create({
        page,
        source,
        path,
        navigate,
        loadComponent: componentPath => withRegistration(normalize(componentPath), components),
      }));
      page.__root = entry.view.element;
      entry.flush = () => {
        if (entry.frame) cancelAnimationFrame(entry.frame);
        render();
      };
      return entry;
    }

    function show(entry, initialize) {
      if (initialize) stage.appendChild(entry.view.element);
      entry.view.element.hidden = false;
      updateShell();
      if (initialize) invoke(entry.page, "onLoad", entry.page.options);
      if (current() !== entry) return;
      invoke(entry.page, "onShow");
      if (current() !== entry) return;
      entry.flush();
      if (initialize) invoke(entry.page, "onReady");
    }

    function hide(entry) {
      if (!entry) return;
      invoke(entry.page, "onHide");
      entry.view.element.hidden = true;
    }

    function unload(entry) {
      if (!entry) return;
      invoke(entry.page, "onUnload");
      entry.alive = false;
      timers.dispose(entry);
      if (entry.frame) cancelAnimationFrame(entry.frame);
      entry.view.destroy();
      entry.view.element.remove();
    }

    function popEntry() {
      unload(current());
      entries.pop();
    }

    function navigate(url, type = "navigateTo") {
      const { path, options } = splitRoute(url, current()?.path || "");
      if (!routes.has(path)) {
        window.wx.showToast({ title: "此入口需在微信中使用", icon: "none" });
        return false;
      }
      if (type === "switchTab" && current()?.path === path && entries.length === 1) return true;
      let entry;
      try {
        entry = createEntry(path, options);
      } catch (error) {
        report(error, path);
        window.wx.showToast({ title: "页面加载失败", icon: "none" });
        return false;
      }
      if (type === "reLaunch" || type === "switchTab") {
        hide(current());
        while (entries.length) popEntry();
      } else if (type === "redirectTo") {
        hide(current());
        popEntry();
      } else {
        hide(current());
      }
      tabsVisible = true;
      entries.push(entry);
      show(entry, true);
      return true;
    }

    function programBack(delta = 1) {
      if (entries.length < 2) return false;
      const steps = Math.min(entries.length - 1, Math.max(1, Math.floor(Number(delta) || 1)));
      hide(current());
      for (let count = 0; count < steps; count++) popEntry();
      tabsVisible = true;
      show(current(), false);
      return true;
    }

    function hardwareBack() {
      if (window.wx.__dismissOverlay?.()) return true;
      const entry = current();
      if (!entry || entries.length < 2) return false;
      for (const method of ["onBackPress", "onBeforeBack", "onBeforeLeave"]) {
        if (typeof entry.page[method] === "function" && invoke(entry.page, method)) return true;
      }
      return programBack();
    }

    for (const tab of tabs) {
      const button = document.createElement("button");
      const image = document.createElement("img");
      const label = document.createElement("span");
      image.alt = "";
      label.textContent = tab.text;
      button.type = "button";
      button.append(image, label);
      button.addEventListener("click", () => navigate("/" + tab.pagePath, "switchTab"));
      tabHost.appendChild(button);
      iconForTab.set(tab, { button, image });
    }
    tabHost.style.setProperty("--astra-tab-color", tabBar?.color || "#7a7e83");
    tabHost.style.setProperty("--astra-tab-selected", tabBar?.selectedColor || "#3cc51f");
    backButton.addEventListener("click", hardwareBack);
    menuButton.addEventListener("click", () => {
      const share = current()?.page?.onShareAppMessage;
      if (typeof share === "function") window.wx.__shareAppMessage?.({}, "menu");
      else window.AstraAndroid?.shareText?.("星策 AstraPloy");
    });

    const resize = () => stage.style.setProperty("--astra-page-height", stage.clientHeight + "px");
    new ResizeObserver(resize).observe(stage);
    document.addEventListener("visibilitychange", () => {
      const hidden = document.hidden;
      window.wx.__setAppHidden?.(hidden);
      invoke(app, hidden ? "onHide" : "onShow");
      invoke(current()?.page, hidden ? "onHide" : "onShow");
    });

    window.AstraPloy = { back: hardwareBack };
    if (location.hostname === "127.0.0.1" || location.hostname === "localhost") {
      window.AstraPloy.inspect = () => ({
        route: current()?.path, page: current()?.page, errors: [...errors], navigate,
      });
    }
    load("app");
    if (typeof app.getShare !== "function") {
      app.getShare = () => ({ title: "星策 AstraPloy", path: "/" + home });
    }
    invoke(app, "onLaunch", { path: home, query: {}, scene: 1001 });
    invoke(app, "onShow", { path: home, query: {}, scene: 1001 });
    if (!navigate("/" + home, "reLaunch")) throw new Error("练习首页未能加载");
    const requested = new URLSearchParams(location.search).get("route");
    if (requested) {
      const { path, options } = splitRoute(requested);
      if (path === calculation && hasOwn(options, "pkData")) {
        if (validChallenge(options.pkData)) navigate(requested);
        else window.wx.showToast({ title: "PK数据无效", icon: "none" });
      } else if (path !== home && routes.has(path) && shareEntries.has(path)
        && Object.keys(options).length === 0) {
        navigate(requested);
      }
    }
    resize();
  }

  window.AstraRuntime = { createModuleLoader, applyData, splitRoute, createTimerScope, validChallenge };
  if (globalThis.document) {
    document.addEventListener("DOMContentLoaded", () => {
      try {
        boot(window.MiniProgramSource);
      } catch (error) {
        console.error(error);
        document.getElementById("astra-stage").textContent = "星策启动失败，请退出后重试。";
      }
    }, { once: true });
  }
})();
