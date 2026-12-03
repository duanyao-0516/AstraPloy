(() => {
  "use strict";

  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const nativeTags = new Set(["button", "canvas", "input", "label", "textarea", "video"]);
  const assetAliases = {
    "package-shutui/images/delete.png": "images/delete.png",
    "package-shutui/images/fanhui.png": "images/fanhui.png",
    "pages/image/complete.png": "images/complete.png",
    "pages/image/delete.png": "images/delete.png"
  };
  const eventTypes = {
    tap: "click", load: "load", error: "error", ended: "ended", input: "input",
    change: "change", focus: "focusin", blur: "focusout", scroll: "scroll",
    touchstart: "touchstart", touchmove: "touchmove", touchend: "touchend", touchcancel: "touchcancel",
    mousedown: "mousedown", mousemove: "mousemove", mouseup: "mouseup"
  };
  const styleNodes = new Map();
  const parsedTemplates = new Map();
  const expressions = new Map();
  const records = new WeakMap();
  const entityCache = new Map();
  const decoder = document.createElement("textarea");
  let nextRadioGroup = 0;

  function decode(text) {
    if (!/&(?:#\w+|[a-z]+);/i.test(text)) return text;
    if (!entityCache.has(text)) {
      decoder.innerHTML = text.replace(/</g, "&lt;");
      if (entityCache.size >= 1024) entityCache.clear();
      entityCache.set(text, decoder.value);
    }
    return entityCache.get(text);
  }

  function normalizePath(relative, parent = "") {
    const parts = relative.startsWith("/") ? [] : parent.split("/").slice(0, -1);
    for (const part of relative.split("/")) {
      if (part === "..") parts.pop();
      else if (part && part !== ".") parts.push(part);
    }
    return parts.join("/");
  }

  function asset(value, parent) {
    if (!value) return "";
    const url = String(value).trim();
    if (url.startsWith("./mini/")) return url;
    if (/^(?:https?:|blob:|data:image\/|data:audio\/|data:video\/|\/\/|#)/i.test(url)) return url;
    if (/^[\w+.-]+:/.test(url)) return "";
    const path = normalizePath(url, parent);
    return "./mini/" + (assetAliases[path] || path);
  }

  function cssValues(css, path) {
    return css.replace(/url\(\s*(['"]?)(.*?)\1\s*\)|(-?(?:\d+\.?\d*|\.\d+))(rpx|vh)\b/gi,
      (match, quote, url, number, unit) => {
        if (url != null) {
          const font = url.match(/^https:\/\/unpkg\.com\/katex@0\.13\.16\/dist\/fonts\/(KaTeX_[\w-]+\.(?:woff2?|ttf))$/);
          if (font) return 'url("./mini/fonts/' + font[1] + '")';
          if (/^(?:[\w+.-]+:|\/\/|#|%23)/.test(url)) return match;
          return 'url("' + asset(url, path) + '")';
        }
        if (unit.toLowerCase() === "rpx") return Number((Number(number) * 100 / 750).toFixed(8)) + "vw";
        const height = "var(--astra-page-height, 100dvh)";
        const ratio = Number(number) / 100;
        return ratio === 1 ? height : "calc(" + ratio + " * " + height + ")";
      });
  }

  function splitSelectors(value) {
    const pieces = [];
    let depth = 0;
    let quote = "";
    let start = 0;
    for (let i = 0; i < value.length; i++) {
      const char = value[i];
      if (char === "\\") { i++; continue; }
      if (quote) {
        if (char === quote) quote = "";
        continue;
      }
      if (char === "'" || char === '"') quote = char;
      else if (char === "(" || char === "[") depth++;
      else if (char === ")" || char === "]") depth--;
      else if (char === "," && !depth) {
        pieces.push(value.slice(start, i));
        start = i + 1;
      }
    }
    pieces.push(value.slice(start));
    return pieces;
  }

  function scopeSelector(selector, scope) {
    const prefix = ":where(" + scope + ")";
    const replaced = selector.trim().replace(/(^|[\s>+~,(])(wx-)?([a-z][\w-]*)(?=$|[\s>+~.#:\[,)])/gi,
      (all, prefix, wx, tag) => {
        if (nativeTags.has(tag)) return prefix + tag + '[data-wx-tag="' + tag + '"]';
        if (wx || knownTags.has(tag)) return prefix + "wx-" + tag;
        return all;
      });
    if (/^(?:body|page|html|:root|wx-body|\.wx-root)(?=$|[\s>+~.#:\[])/.test(replaced)) {
      return replaced.replace(/^(?:body|page|html|:root|wx-body|\.wx-root)/, prefix);
    }
    return prefix + " " + replaced;
  }

  function scopedCSS(raw, scope, path) {
    const css = cssValues(raw.replace(/\/\*[\s\S]*?\*\//g, ""), path);
    function scopeRules(rules) {
      let output = "";
      let start = 0;
      let block = -1;
      let depth = 0;
      let parentheses = 0;
      let quote = "";
      for (let i = 0; i < rules.length; i++) {
        const char = rules[i];
        if (char === "\\") { i++; continue; }
        if (quote) {
          if (char === quote) quote = "";
          continue;
        }
        if (char === "'" || char === '"') { quote = char; continue; }
        if (char === "(") { parentheses++; continue; }
        if (char === ")") { parentheses--; continue; }
        if (parentheses) continue;
        if (char === ";" && !depth) {
          output += rules.slice(start, i + 1);
          start = i + 1;
        } else if (char === "{") {
          if (depth++ === 0) block = i;
        } else if (char === "}" && --depth === 0) {
          const header = rules.slice(start, block).trim();
          const body = rules.slice(block + 1, i);
          if (/^@(?:media|supports|layer|container)\b/i.test(header)) {
            output += header + "{" + scopeRules(body) + "}";
          } else if (header.startsWith("@")) {
            output += header + "{" + body + "}";
          } else if (header) {
            output += splitSelectors(header).map(selector => scopeSelector(selector, scope)).join(",") + "{" + body + "}";
          }
          start = i + 1;
        }
      }
      return output + rules.slice(start);
    }
    return scopeRules(css);
  }

  function acquireStyle(raw, scope, path) {
    if (!raw) return () => {};
    const key = JSON.stringify([scope, path, raw.length]);
    let entry = styleNodes.get(key);
    if (!entry) {
      const node = document.createElement("style");
      node.textContent = scopedCSS(raw, scope, path);
      entry = { node, count: 0 };
      styleNodes.set(key, entry);
      document.head.appendChild(node);
    }
    entry.count++;
    return () => {
      if (--entry.count === 0) {
        entry.node.remove();
        styleNodes.delete(key);
      }
    };
  }

  function evaluate(code, scope) {
    let expression = expressions.get(code);
    if (!expression) {
      try {
        expression = new Function("scope", "with (scope) { return (" + code + "); }");
      } catch (error) {
        console.warn("Recovered WXML expression:", code, error);
        expression = () => undefined;
      }
      expressions.set(code, expression);
    }
    try {
      return expression(scope);
    } catch (error) {
      if (error instanceof ReferenceError || error instanceof TypeError) return undefined;
      throw error;
    }
  }

  function print(value) {
    return value == null ? "" : String(value);
  }

  function compile(value) {
    if (value === true) return () => true;
    const source = decode(value);
    const template = [...source.matchAll(/\{\{([\s\S]*?)\}\}/g)];
    if (template.length === 0) return () => source;
    if (template.length === 1 && template[0][0] === source) {
      return scope => evaluate(template[0][1], scope);
    }
    return scope => {
      let output = "";
      let mark = 0;
      for (const match of template) {
        output += source.slice(mark, match.index) + print(evaluate(match[1], scope));
        mark = match.index + match[0].length;
      }
      return output + source.slice(mark);
    };
  }

  function parse(raw) {
    if (parsedTemplates.has(raw)) return parsedTemplates.get(raw);
    const children = [];
    const stack = [{ children }];
    const tokens = /<!--[\s\S]*?-->|<\/?[a-z][\w-]*(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
    const attributes = /([^\s=/'"<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let last = 0;
    let nextId = 0;

    function appendText(rawText) {
      const text = rawText.replace(/^\r?\n[\t ]*|\r?\n[\t ]*$/g, "");
      if (text === "" || (!text.trim() && rawText.includes("\n"))) return;
      stack.at(-1).children.push({ id: nextId++, text: compile(text) });
    }

    for (const match of raw.matchAll(tokens)) {
      const token = match[0];
      appendText(raw.slice(last, match.index));
      last = match.index + token.length;
      if (token.startsWith("<!--")) continue;
      const tagMatch = token.match(/^<(\/?)([\w-]+)/);
      const tag = tagMatch[2].toLowerCase();
      if (tagMatch[1]) {
        if (stack.at(-1).tag === tag) stack.pop();
        continue;
      }
      const values = Object.create(null);
      for (const part of token.slice(tagMatch[0].length, token.endsWith("/>") ? -2 : -1).matchAll(attributes)) {
        values[part[1].toLowerCase()] = compile(part[2] ?? part[3] ?? part[4] ?? true);
      }
      const node = { id: nextId++, tag, values, children: [] };
      stack.at(-1).children.push(node);
      if (!token.endsWith("/>") && !["input", "textarea-placeholder"].includes(tag)) stack.push(node);
    }
    appendText(raw.slice(last));
    parsedTemplates.set(raw, children);
    return children;
  }

  function enabled(value) {
    return value !== "false" && value !== "0" && Boolean(value);
  }

  function classes(value) {
    if (Array.isArray(value)) return value.map(classes).filter(Boolean).join(" ");
    return print(value);
  }

  const helpers = {
    tools: {
      contains: (list, value) => typeof list?.length === "number" &&
        Array.prototype.some.call(list, entry => entry == value)
    },
    parse: {
      getLeft: (left, right) => left && !right ? left + "rpx" : "auto",
      getRight: (left, right) => !left || right ? right + "rpx" : "auto",
      getWidth(span, width) {
        if (width) return width;
        const columns = Number(span);
        if (!Number.isInteger(columns) || columns < 1 || columns > 24) return undefined;
        return Number((columns * 100 / 24).toFixed(8)) + "%";
      }
    }
  };
  const knownTags = new Set(("view text image scroll-view navigator picker swiper swiper-item radio " +
    "radio-group switch slider rich-text modal toast page-container icon mp-icon ad ad-custom").split(" "));

  function readConfig(configs, path) {
    const value = configs?.[path + ".json"];
    return typeof value === "string" ? JSON.parse(value) : value || {};
  }

  function componentMapping(source, path) {
    const root = readConfig(source.configs, "app");
    const local = readConfig(source.configs, path);
    const entries = { ...root.usingComponents, ...local.usingComponents };
    for (const [tag, url] of Object.entries(entries)) {
      const parent = hasOwn(local.usingComponents || {}, tag) ? path : "";
      const resolved = normalizePath(url, parent);
      entries[tag] = resolved;
    }
    return entries;
  }

  function valuesOf(values, scope) {
    const attributes = Object.create(null);
    for (const [name, getter] of Object.entries(values)) {
      if (!name.startsWith("wx:")) attributes[name] = getter(scope);
    }
    return attributes;
  }

  function touchPoint(point, element) {
    const canvas = element?.closest?.("canvas");
    const rect = canvas?.getBoundingClientRect();
    return {
      identifier: point.identifier ?? point.pointerId ?? 0,
      clientX: point.clientX, clientY: point.clientY,
      pageX: point.pageX, pageY: point.pageY,
      x: rect ? point.clientX - rect.left : point.clientX,
      y: rect ? point.clientY - rect.top : point.clientY
    };
  }

  function targetData(element) {
    const target = element?.closest?.("[data-wx-tag]") || element;
    const record = records.get(target);
    return {
      id: target?.id || record?.attrs.id || "", dataset: record?.dataset || {},
      offsetLeft: target?.offsetLeft || 0, offsetTop: target?.offsetTop || 0
    };
  }

  function dispatch(record, type, event, detail, target = event?.target, changedTouches = [], touches = []) {
    const binding = record.events[type];
    if (!binding) return;
    if (binding.catch && event) {
      event.stopPropagation();
      if (type === "touchmove" || type === "longpress") {
        if (event.cancelable) event.preventDefault();
      }
    }
    const method = record.owner?.[binding.handler];
    if (typeof method !== "function") return;
    const argument = {
      type, timeStamp: event?.timeStamp ?? Date.now(), detail: detail || {},
      target: targetData(target || record.node), currentTarget: targetData(record.node),
      touches, changedTouches
    };
    if (event && /^mouse/.test(type)) {
      const point = touchPoint(event, record.node);
      Object.assign(argument, {
        clientX: point.x, clientY: point.y, pageX: point.pageX, pageY: point.pageY
      });
    }
    return method.call(record.owner, argument);
  }

  function configureEvents(record, attributes) {
    record.events = Object.create(null);
    record.dataset = Object.create(null);
    for (const [name, value] of Object.entries(attributes)) {
      if (name.startsWith("data-")) {
        const key = name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        record.dataset[key] = value;
        continue;
      }
      const binding = name.match(/^(catch|bind):?([\w-]+)$/);
      if (binding) record.events[binding[2]] = { handler: value, catch: binding[1] === "catch" };
    }
  }

  function addBaseListeners(record) {
    const { node } = record;
    const touchTypes = ["touchstart", "touchmove", "touchend", "touchcancel"];
    const mouseTypes = ["mousedown", "mousemove", "mouseup"];

    function touch(event, type, pointer = false) {
      const points = list => Array.from(list || [], value => touchPoint(value, node));
      const changed = points(pointer ? [event] : event.changedTouches);
      const active = type === "touchend" || type === "touchcancel" ? [] : [event];
      dispatch(record, type, event, {}, event.target, changed, points(pointer ? active : event.touches));
    }

    for (const [type, domType] of Object.entries(eventTypes)) {
      if (touchTypes.includes(type)) {
        node.addEventListener(domType, event => touch(event, type), { passive: false });
      } else {
        node.addEventListener(domType, event => {
          const value = event.target.value;
          if (type === "tap" && record.swallowClick) {
            record.swallowClick = false;
            event.stopPropagation();
            event.preventDefault();
            return;
          }
          if (type === "change" && record.tag === "radio-group") {
            if (event.target.type === "radio") dispatch(record, type, event, { value });
          } else if (type === "change" && record.tag === "switch") {
            if (event.target === record.control) dispatch(record, type, event, { value: event.target.checked });
          } else if (type === "change" && record.tag === "slider") {
            if (event.target === record.control) dispatch(record, type, event, { value: Number(value) });
          } else if (type === "change" && record.tag === "picker") {
            if (event.target === record.control) dispatch(record, type, event, { value });
          } else if (type === "input" || type === "change" || type === "focus" || type === "blur") {
            if (event.target === node) dispatch(record, type, event, { value, cursor: event.target.selectionStart ?? 0 });
          } else if (type === "tap" || mouseTypes.includes(type)) {
            dispatch(record, type, event, { x: event.pageX, y: event.pageY }, event.target);
          } else {
            dispatch(record, type, event, event.detail);
          }
        }, type === "load" || type === "error");
      }
    }

    node.addEventListener("keydown", event => {
      if (event.key === "Enter" && record.tag === "input") {
        dispatch(record, "confirm", event, { value: node.value });
        if (!enabled(record.attrs.confirmhold)) node.blur();
      }
    });

    const pointerTypes = ["pointerdown", "pointermove", "pointerup", "pointercancel"];
    for (const [index, type] of pointerTypes.entries()) {
      node.addEventListener(type, event => {
        if (event.pointerType !== "mouse" || record.events[mouseTypes[index]]) return;
        if (index === 0) {
          if (!touchTypes.some(touchType => record.events[touchType])) return;
          record.mousePointer = event.pointerId;
          if (record.tag === "canvas") node.setPointerCapture?.(event.pointerId);
        }
        if (record.mousePointer !== event.pointerId) return;
        touch(event, touchTypes[index], true);
        if (index >= 2) record.mousePointer = null;
      });
    }

    node.addEventListener("pointerdown", event => {
      const binding = record.events.longpress;
      if (!binding || (!binding.handler && !binding.catch)) return;
      record.pressStart = [event.clientX, event.clientY];
      clearTimeout(record.pressTimer);
      record.pressTimer = setTimeout(() => {
        record.swallowClick = true;
        dispatch(record, "longpress", event, { x: event.pageX, y: event.pageY }, event.target, [touchPoint(event, node)], [touchPoint(event, node)]);
      }, 500);
    });
    node.addEventListener("pointermove", event => {
      if (!record.pressStart) return;
      const [x, y] = record.pressStart;
      if (Math.hypot(event.clientX - x, event.clientY - y) > 10) {
        clearTimeout(record.pressTimer);
        record.pressStart = null;
      }
    });
    for (const type of ["pointerup", "pointercancel"]) {
      node.addEventListener(type, () => {
        clearTimeout(record.pressTimer);
        record.pressStart = null;
        if (record.swallowClick) setTimeout(() => { record.swallowClick = false; }, 250);
      });
    }
  }

  function setAttribute(node, name, value) {
    if (value == null || value === false) {
      if (node.hasAttribute(name)) node.removeAttribute(name);
    } else {
      const next = value === true ? "" : String(value);
      if (node.getAttribute(name) !== next) node.setAttribute(name, next);
    }
  }

  function safeRichChildren(nodes, path, output) {
    if (nodes == null) return;
    if (typeof nodes === "string") {
      const template = document.createElement("template");
      template.innerHTML = nodes;
      const convert = node => node.nodeType === Node.TEXT_NODE
        ? { type: "text", text: node.textContent }
        : {
          name: node.localName,
          attrs: Object.fromEntries(Array.from(node.attributes || [], value => [value.name, value.value])),
          children: Array.from(node.childNodes || [], convert)
        };
      safeRichChildren(Array.from(template.content.childNodes, convert), path, output);
      return;
    }
    for (const value of Array.isArray(nodes) ? nodes : [nodes]) {
      if (!value) continue;
      if (value.type === "text" || !value.name) {
        output.appendChild(document.createTextNode(decode(print(value.text))));
        continue;
      }
      const name = print(value.name).toLowerCase();
      const allowed = /^(?:a|abbr|article|b|blockquote|br|code|div|em|h[1-6]|hr|i|img|li|ol|p|pre|s|small|span|strong|sub|sup|table|tbody|td|th|thead|tr|u|ul)$/;
      const element = document.createElement(allowed.test(name) ? name : "span");
      for (const [key, raw] of Object.entries(value.attrs || {})) {
        const text = decode(print(raw));
        if (key === "src" && name === "img") setAttribute(element, key, asset(text, path));
        else if (key === "style") setAttribute(element, key, cssValues(text, path));
        else if (/^(?:class|title|alt|height|width|align|colspan|rowspan|aria-[\w-]+)$/.test(key)) setAttribute(element, key, text);
      }
      safeRichChildren(value.children, path, element);
      output.appendChild(element);
    }
  }

  function mountSwiper(record) {
    const { node } = record;
    let start;
    let moved = false;
    let gated = false;
    const count = () => node.childElementCount;
    const position = delta => node.style.setProperty("--wx-swiper-offset", "calc(" + (-100 * record.slide) + "% + " + delta + "px)");

    record.moveTo = (requested, source, event) => {
      const next = Math.max(0, Math.min(count() - 1, requested));
      const changed = next !== record.slide;
      const wasInitialized = record.slide !== undefined;
      record.slide = next;
      node.removeAttribute("data-swiper-dragging");
      position(0);
      if (!changed || !wasInitialized) return;
      const detail = { current: next, source };
      if (source === "touch") dispatch(record, "change", event, detail);
      clearTimeout(record.slideTimer);
      record.slideTimer = setTimeout(() => dispatch(record, "animationfinish", null, detail), 240);
    };

    node.addEventListener("pointerdown", event => {
      if (event.button !== 0 || count() < 2) return;
      start = { x: event.clientX, y: event.clientY, pointer: event.pointerId };
      moved = false;
    });
    node.addEventListener("pointermove", event => {
      if (!start || start.pointer !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!moved && Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
        start = undefined;
        return;
      }
      if (!moved && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
        moved = true;
        node.setPointerCapture?.(event.pointerId);
        node.setAttribute("data-swiper-dragging", "");
        dispatch(record, "transition", event, { dx, dy });
      }
      if (moved) {
        const atEdge = (dx > 0 && record.slide === 0) || (dx < 0 && record.slide === count() - 1);
        position(dx * (atEdge ? 0.3 : 1));
      }
    });
    for (const type of ["pointerup", "pointercancel"]) {
      node.addEventListener(type, event => {
        if (!start || start.pointer !== event.pointerId) return;
        const dx = event.clientX - start.x;
        start = undefined;
        if (!moved) return;
        gated = true;
        setTimeout(() => { gated = false; }, 400);
        const step = type === "pointerup" && Math.abs(dx) > 38 ? Math.sign(-dx) : 0;
        const previous = record.slide;
        record.moveTo(previous + step, "touch", event);
        if (record.slide === previous) dispatch(record, "animationfinish", null, { current: previous, source: "touch" });
      });
    }
    node.addEventListener("click", event => {
      if (gated) {
        gated = false;
        event.stopPropagation();
        event.preventDefault();
      }
    }, true);
  }

  function mountControl(record, context) {
    const { node, tag } = record;
    const create = (name, className) => {
      const element = document.createElement(name);
      if (className) element.className = className;
      node.appendChild(element);
      return element;
    };

    switch (tag) {
    case "image":
      record.control = create("img", "wx-image-content");
      record.control.draggable = false;
      break;
    case "picker":
      record.childrenHost = create("div", "wx-picker-content");
      record.control = create("select", "wx-picker-control");
      break;
    case "switch":
    case "radio":
    case "slider":
      record.control = create("input", "wx-" + tag + "-input");
      record.control.type = { switch: "checkbox", radio: "radio", slider: "range" }[tag];
      if (tag === "switch") record.control.setAttribute("role", "switch");
      if (tag === "slider") record.label = create("output", "wx-slider-value");
      break;
    case "radio-group":
      record.radioName = "wx-radio-" + ++nextRadioGroup;
      break;
    case "icon":
    case "mp-icon":
    case "add-icon":
      record.control = create("span", "wx-icon-glyph");
      break;
    case "toast":
      record.childrenHost = create("span", "wx-toast-content");
      break;
    case "modal":
      record.childrenHost = create("div", "wx-modal-content");
      record.dialog = create("div", "wx-modal-dialog");
      record.title = document.createElement("div");
      record.title.className = "wx-modal-title";
      record.dialog.appendChild(record.title);
      const actions = document.createElement("div");
      actions.className = "wx-modal-actions";
      record.dialog.appendChild(actions);
      for (const type of ["cancel", "confirm"]) {
        const button = document.createElement("button");
        button.type = "button";
        button.addEventListener("click", event => {
          event.stopPropagation();
          dispatch(record, type, event, {});
        });
        actions.appendChild(button);
        record[type] = button;
      }
      break;
    case "swiper":
      mountSwiper(record);
      break;
    case "navigator":
      node.setAttribute("role", "link");
      node.tabIndex = 0;
      node.addEventListener("click", event => {
        const url = record.attrs.url;
        const type = record.attrs["open-type"] || record.attrs.opentype || "navigate";
        if (enabled(record.attrs.disabled)) return;
        if (record.attrs.target === "miniProgram" || /^https?:/i.test(url)) {
          window.wx?.showToast({ title: "此链接需要微信", icon: "none" });
        } else if (type.toLowerCase() === "navigateback") {
          context.navigate(Number(record.attrs.delta) || 1, "navigateBack");
        } else if (url) {
          const actions = { navigate: "navigateTo", redirect: "redirectTo" };
          const [relative, ...rest] = String(url).split("?");
          const route = "/" + normalizePath(relative, record.path);
          context.navigate(route + (rest.length ? "?" + rest.join("?") : ""), actions[type] || type);
        }
        event.preventDefault();
      });
      node.addEventListener("keydown", event => { if (event.key === "Enter") node.click(); });
      break;
    case "button":
      node.addEventListener("click", event => {
        if ((record.attrs.opentype || record.attrs["open-type"]) === "share") {
          window.wx?.__shareAppMessage(targetData(node), "button");
        } else if (["contact", "launchApp", "getPhoneNumber", "getUserInfo"].includes(record.attrs.opentype || record.attrs["open-type"])) {
          event.preventDefault();
          window.wx?.showToast({ title: "此操作需要微信", icon: "none" });
        }
      });
      break;
    case "page-container":
      node.addEventListener("click", event => {
        if (event.target === node && enabled(record.attrs.overlay)) dispatch(record, "clickoverlay", event, {});
      });
      break;
    }
  }

  function valueOf(node, value, previous) {
    if (value !== previous && value != null && node.value !== String(value)) node.value = String(value);
  }

  function updateControl(record, attrs, previous, context) {
    const { node, control, tag } = record;
    switch (tag) {
    case "input":
    case "textarea": {
      const inputMode = { digit: "decimal", number: "numeric", idcard: "numeric", keyboard: "text" };
      if (tag === "input") {
        const type = enabled(attrs.password) ? "password" : attrs.type;
        setAttribute(node, "type", ["search", "email", "tel", "url", "password"].includes(type) ? type : "text");
        setAttribute(node, "inputmode", inputMode[type]);
      }
      const maxLength = attrs.maxlength != null && Number(attrs.maxlength) >= 0 ? attrs.maxlength : null;
      setAttribute(node, "maxlength", maxLength);
      setAttribute(node, "placeholder", attrs.placeholder);
      if (attrs.placeholderstyle !== previous.placeholderstyle) {
        const placeholder = print(attrs.placeholderstyle).match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
        node.style.setProperty("--wx-placeholder-color", placeholder?.[1].trim() || "");
      }
      setAttribute(node, "enterkeyhint", ({ send: "send", search: "search", next: "next", go: "go", done: "done" })[attrs.confirmtype]);
      valueOf(node, attrs.value, previous.value);
      if (enabled(attrs.focus) && !enabled(previous.focus)) {
        queueMicrotask(() => { if (node.isConnected && node.getClientRects().length) node.focus(); });
      }
      break;
    }
    case "image": {
      const src = asset(attrs.src, record.path);
      setAttribute(control, "src", src || null);
      setAttribute(control, "alt", attrs.alt || "");
      setAttribute(control, "loading", enabled(attrs.lazyload) ? "lazy" : null);
      setAttribute(node, "data-image-mode", attrs.mode || "scaleToFill");
      break;
    }
    case "canvas":
      setAttribute(node, "id", attrs.id || attrs.canvasid || attrs["canvas-id"]);
      setAttribute(node, "data-canvas-id", attrs.canvasid || attrs["canvas-id"]);
      setAttribute(node, "canvas-id", attrs.canvasid || attrs["canvas-id"]);
      if (attrs.width !== previous.width) setAttribute(node, "width", attrs.width);
      if (attrs.height !== previous.height) setAttribute(node, "height", attrs.height);
      setAttribute(node, "data-no-scroll", enabled(attrs.disablescroll || attrs["disable-scroll"]));
      break;
    case "picker": {
      const options = Array.isArray(attrs.range) ? attrs.range : [];
      const labels = options.map(item => print(attrs.rangekey ? item?.[attrs.rangekey] : item));
      const signature = JSON.stringify(labels);
      if (signature !== record.optionSignature) {
        control.replaceChildren(...labels.map((text, index) => new Option(text, String(index))));
        record.optionSignature = signature;
      }
      control.disabled = enabled(attrs.disabled) || !labels.length;
      if (attrs.value !== previous.value || control.selectedIndex === -1) {
        control.value = String(attrs.value ?? 0);
      }
      control.setAttribute("aria-label", record.childrenHost.textContent.trim() || "请选择");
      break;
    }
    case "switch":
    case "radio": {
      control.disabled = enabled(attrs.disabled);
      if (attrs.checked !== previous.checked) control.checked = enabled(attrs.checked);
      if (attrs.color !== previous.color) control.style.setProperty("--wx-control-color", attrs.color || "");
      if (tag === "radio") {
        const group = node.closest("wx-radio-group");
        const groupName = records.get(group)?.radioName;
        if (groupName) control.name = groupName;
        control.value = print(attrs.value);
        // A label with a "for" attribute targets the native radio using the WXML ID.
        if (attrs.id) {
          setAttribute(node, "id", null);
          setAttribute(control, "id", attrs.id);
        }
      } else {
        control.setAttribute("aria-label", print(attrs["aria-label"] || "开关"));
      }
      break;
    }
    case "slider":
      setAttribute(control, "min", attrs.min ?? 0);
      setAttribute(control, "max", attrs.max ?? 100);
      setAttribute(control, "step", attrs.step ?? 1);
      control.disabled = enabled(attrs.disabled);
      control.style.accentColor = attrs.activecolor || "#07c160";
      valueOf(control, attrs.value, previous.value);
      record.label.hidden = !enabled(attrs.showvalue);
      record.label.textContent = String(control.value);
      if (!record.rangeListener) {
        record.rangeListener = true;
        control.addEventListener("input", () => { record.label.textContent = String(control.value); });
      }
      break;
    case "radio-group":
      for (const item of node.querySelectorAll("wx-radio > input[type=radio]")) item.name = record.radioName;
      break;
    case "rich-text":
      if (attrs.nodes !== previous.nodes) {
        const fragment = document.createDocumentFragment();
        safeRichChildren(attrs.nodes, record.path, fragment);
        node.replaceChildren(fragment);
      }
      break;
    case "icon":
    case "mp-icon":
    case "add-icon": {
      const symbols = { circle: "○", success: "✓", success_no_circle: "✓", clear: "×", cancel: "×", info: "i", warn: "!" };
      const icon = attrs.type || attrs.icon;
      control.textContent = tag !== "icon" ? "+" : symbols[icon] || "●";
      setAttribute(node, "data-icon-type", tag === "icon" ? icon : "add");
      node.style.setProperty("--wx-icon-size", (Number(attrs.size) || 23) + "px");
      node.style.setProperty("--wx-icon-color", attrs.color || "");
      setAttribute(node, "aria-hidden", "true");
      break;
    }
    case "video":
      setAttribute(node, "src", asset(attrs.src, record.path) || null);
      setAttribute(node, "poster", asset(attrs.poster, record.path) || null);
      node.autoplay = enabled(attrs.autoplay);
      node.loop = enabled(attrs.loop);
      node.muted = enabled(attrs.muted);
      node.controls = attrs.controls == null || enabled(attrs.controls);
      node.playsInline = true;
      break;
    case "swiper":
      if (attrs.current !== previous.current || record.slide === undefined) {
        record.moveTo(Number(attrs.current) || 0, "");
      }
      break;
    case "scroll-view":
      setAttribute(node, "data-scroll-y", enabled(attrs.scrolly || attrs["scroll-y"]));
      setAttribute(node, "data-scroll-x", enabled(attrs.scrollx || attrs["scroll-x"]));
      if (attrs.scrolltop != null && attrs.scrolltop !== previous.scrolltop) node.scrollTop = attrs.scrolltop;
      if (attrs.scrollleft != null && attrs.scrollleft !== previous.scrollleft) node.scrollLeft = attrs.scrollleft;
      break;
    case "page-container": {
      const shown = enabled(attrs.show);
      const wasShown = enabled(previous.show);
      setAttribute(node, "hidden", !shown);
      setAttribute(node, "data-overlay", enabled(attrs.overlay));
      setAttribute(node, "data-position", attrs.position);
      if (shown !== wasShown) {
        queueMicrotask(() => {
          if (context.destroyed || enabled(record.attrs.show) !== shown) return;
          dispatch(record, shown ? "beforeenter" : "beforeleave", null, {});
          dispatch(record, shown ? "enter" : "leave", null, {});
        });
      }
      break;
    }
    case "modal":
      record.dialog.hidden = !attrs.title;
      record.title.textContent = print(attrs.title);
      record.cancel.textContent = attrs.canceltext ?? "取消";
      record.confirm.textContent = attrs.confirmtext ?? "确定";
      record.cancel.hidden = attrs.canceltext === "";
      record.confirm.hidden = attrs.confirmtext === "";
      break;
    case "toast":
      if (enabled(previous.hidden) !== enabled(attrs.hidden) || (!record.updated && !enabled(attrs.hidden))) {
        clearTimeout(record.toastTimer);
        if (!enabled(attrs.hidden)) {
          record.toastTimer = setTimeout(() => dispatch(record, "change", null, { value: false }), Number(attrs.duration) || 2000);
        }
      }
      break;
    }
  }

  function applyAnimation(record, animation, previous) {
    if (!animation || animation === previous || !Array.isArray(animation.actions)) return;
    const { node } = record;
    for (const timer of record.animationTimers || []) clearTimeout(timer);
    record.animationTimers = [];
    let offset = 0;
    for (const action of animation.actions) {
      const apply = () => {
        const duration = Number(action.duration) || 0;
        const delay = Number(action.delay) || 0;
        node.style.transition = "all " + duration + "ms " + (action.timingFunction || "ease") + " " + delay + "ms";
        if (action.transformOrigin) node.style.transformOrigin = action.transformOrigin;
        if (action.transforms?.length) node.style.transform = action.transforms.join(" ");
        for (const [key, value] of Object.entries(action.styles || {})) {
          node.style.setProperty(key.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase()), cssValues(print(value), record.path));
        }
      };
      if (offset) record.animationTimers.push(setTimeout(apply, offset));
      else apply();
      offset += (Number(action.duration) || 0) + (Number(action.delay) || 0);
    }
  }

  function mount(vnode, context) {
    const { tag, text } = vnode;
    if (tag === "#text") return { node: document.createTextNode(text), key: vnode.key, tag };
    const actual = nativeTags.has(tag) ? tag : "wx-" + tag;
    const node = document.createElement(actual);
    const record = { node, key: vnode.key, tag, attrs: {}, events: {}, children: [], childrenHost: node };
    setAttribute(node, "data-wx-tag", tag);
    records.set(node, record);
    addBaseListeners(record);
    mountControl(record, context);
    return record;
  }

  function updateRecord(record, vnode, context) {
    const { node } = record;
    if (vnode.tag === "#text") {
      if (node.nodeValue !== vnode.text) node.nodeValue = vnode.text;
      return;
    }
    const previous = record.attrs;
    const { attrs } = vnode;
    record.attrs = attrs;
    record.path = vnode.path;
    record.owner = vnode.owner;
    configureEvents(record, attrs);
    setAttribute(node, "class", classes(attrs.class) || null);
    if (attrs.style !== previous.style) setAttribute(node, "style", attrs.style ? cssValues(print(attrs.style), vnode.path) : null);
    setAttribute(node, "id", attrs.id);
    setAttribute(node, "hidden", enabled(attrs.hidden) || vnode.tag === "ad" || vnode.tag === "ad-custom");
    setAttribute(node, "disabled", enabled(attrs.disabled));
    setAttribute(node, "data-wx-clickable", Boolean(record.events.tap?.handler || record.events.touchend?.handler));
    setAttribute(node, "data-wx-catch-move", Boolean(record.events.touchmove?.catch));
    setAttribute(node, "data-wx-button-size", attrs.size);
    setAttribute(node, "data-wx-plain", enabled(attrs.plain));
    setAttribute(node, "data-wx-loading", enabled(attrs.loading));
    setAttribute(node, "data-wx-selectable", enabled(attrs.selectable || attrs["user-select"]));
    if (vnode.tag === "button") setAttribute(node, "type", attrs.type || "button");
    if (vnode.tag === "label") setAttribute(node, "for", attrs.for);
    for (const name of new Set([...Object.keys(previous), ...Object.keys(attrs)])) {
      if (!/^(?:aria-[\w-]+|data-[\w-]+|role|tabindex|title|name)$/.test(name)) continue;
      const value = attrs[name];
      setAttribute(node, name, name.startsWith("data-") && typeof value === "object" ? null : value);
    }

    if (vnode.component) {
      vnode.component.host = record;
      setAttribute(node, "data-astra-component", vnode.component.path);
      setAttribute(node, "data-astra-virtual-host", vnode.component.definition.options?.virtualHost);
      if (!vnode.component.attached) {
        vnode.component.attached = true;
        queueMicrotask(() => {
          if (!vnode.component.active || context.destroyed) return;
          runLifetime(vnode.component, "attached");
          runLifetime(vnode.component, "ready");
        });
      }
    }

    if (vnode.tag !== "rich-text") record.children = reconcile(record.childrenHost, record.children, vnode.children, context);
    updateControl(record, attrs, previous, context);
    applyAnimation(record, attrs.animation, previous.animation);
    record.updated = true;
  }

  function removeRecord(record) {
    for (const child of record.children || []) removeRecord(child);
    for (const timer of [record.pressTimer, record.toastTimer, record.slideTimer, ...(record.animationTimers || [])]) clearTimeout(timer);
    record.node.remove();
  }

  function reconcile(parent, oldRecords, vnodes, context) {
    const prior = new Map(oldRecords.map(record => [record.key, record]));
    const next = [];
    let cursor = parent.firstChild;
    for (const vnode of vnodes) {
      let record = prior.get(vnode.key);
      if (!record || record.tag !== vnode.tag) record = mount(vnode, context);
      else prior.delete(vnode.key);
      if (record.node !== cursor) parent.insertBefore(record.node, cursor);
      cursor = record.node.nextSibling;
      updateRecord(record, vnode, context);
      next.push(record);
    }
    for (const record of prior.values()) removeRecord(record);
    return next;
  }

  function clone(value) {
    if (!value || typeof value !== "object") return value;
    return typeof structuredClone === "function" ? structuredClone(value) : JSON.parse(JSON.stringify(value));
  }

  function updateData(data, updates) {
    for (const [key, value] of Object.entries(updates)) {
      const names = key.match(/[^.\[\]]+/g) || [];
      if (!names.length || names.some(name => ["__proto__", "constructor", "prototype"].includes(name))) continue;
      let target = data;
      for (let index = 0; index < names.length - 1; index++) {
        const name = names[index];
        if (!target[name] || typeof target[name] !== "object") target[name] = /^\d+$/.test(names[index + 1]) ? [] : {};
        target = target[name];
      }
      target[names.at(-1)] = value;
    }
  }

  function runLifetime(instance, name) {
    const handler = instance.definition.lifetimes?.[name] || instance.definition[name];
    if (typeof handler === "function") handler.call(instance.owner);
  }

  function getComponent(context, key, path, attributes) {
    let component = context.instances.get(key);
    if (!component) {
      const definition = context.loadComponent?.(path) || {};
      const properties = definition.properties || {};
      const data = clone(definition.data || {});
      const owner = {
        ...definition.methods, data, properties: data,
        setData(updates, callback) {
          updateData(data, updates || {});
          if (component.active) context.requestRender();
          if (typeof callback === "function") queueMicrotask(() => callback.call(owner));
        },
        triggerEvent(type, detail) {
          if (component.host) dispatch(component.host, type.toLowerCase(), null, detail);
        }
      };
      component = { path, owner, definition, properties, active: true };
      context.instances.set(key, component);
      runLifetime(component, "created");
      if (!context.componentStyles.has(path)) {
        const prefix = context.selector + ' [data-astra-component="' + path + '"]';
        context.componentStyles.set(path, acquireStyle(context.source.styles?.[path + ".wxss"], prefix, path));
      }
    }
    context.usedInstances.add(key);
    const { owner } = component;
    for (const [name, schema] of Object.entries(component.properties)) {
      const key = name.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase());
      let value = attributes[name.toLowerCase()] ?? attributes[key];
      if (value === undefined) {
        value = clone(schema?.value);
      } else if (schema?.type === Boolean) {
        value = enabled(value);
      } else if (schema?.type === Number) {
        value = Number(value);
      } else if (schema?.type === String) {
        value = String(value);
      }
      owner.data[name] = value;
    }
    return component;
  }

  function makeScope(owner) {
    const scope = Object.assign(Object.create(null), helpers, owner.data || {});
    if (typeof owner.isAnswerCorrect === "function") scope.isAnswerCorrect = owner.isAnswerCorrect.bind(owner);
    return scope;
  }

  function expand(nodes, state, context, output, prefix = "") {
    let lastCondition = null;
    for (const node of nodes) {
      if (node.text) {
        let content = print(node.text(state.scope));
        if (state.decodeText) content = decode(content);
        if (content) output.push({ key: prefix + node.id, tag: "#text", text: content });
        if (content.trim()) lastCondition = null;
        continue;
      }

      const test = node.values["wx:if"];
      const alternate = node.values["wx:elif"];
      const otherwise = node.values["wx:else"];
      if (test) lastCondition = Boolean(test(state.scope));
      else if (alternate || otherwise) {
        if (lastCondition || (alternate && !alternate(state.scope))) continue;
        lastCondition = true;
      } else lastCondition = null;
      if (test && !lastCondition) continue;

      const loop = node.values["wx:for"];
      if (!loop) {
        expandNode(node, state, context, output, prefix + node.id);
        continue;
      }
      const value = loop(state.scope);
      if (value == null || (typeof value !== "object" && typeof value !== "string")) continue;
      const itemName = node.values["wx:for-item"]?.(state.scope) || "item";
      const indexName = node.values["wx:for-index"]?.(state.scope) || "index";
      const keyName = node.values["wx:key"]?.(state.scope);
      const duplicates = new Map();
      for (const [index, item] of Object.entries(value)) {
        const scope = Object.create(state.scope);
        scope[itemName] = item;
        scope[indexName] = Array.isArray(value) || typeof value === "string" ? Number(index) : index;
        const keyValue = keyName === "*this" ? item : item?.[keyName];
        const stable = typeof keyValue === "string" || typeof keyValue === "number" ? keyValue : index;
        const base = JSON.stringify(stable);
        const duplicate = duplicates.get(base) || 0;
        duplicates.set(base, duplicate + 1);
        expandNode(node, { ...state, scope }, context, output, prefix + node.id + ":" + base + ":" + duplicate);
      }
    }
  }

  function expandNode(node, state, context, output, key) {
    const { tag, values } = node;
    if (tag === "block") {
      expand(node.children, state, context, output, key + "/");
      return;
    }
    if (tag === "slot") {
      if (state.slot) expand(state.slot.nodes, state.slot.state, context, output, key + "/");
      return;
    }
    const attrs = valuesOf(values, state.scope);
    if (tag === "page-meta") {
      context.background = attrs.rootbackgroundcolor || "";
      return;
    }

    const vnode = { tag, attrs, key, path: state.path, owner: state.owner, children: [] };
    output.push(vnode);
    const componentPath = state.mapping[tag];
    const template = context.source.templates?.[componentPath + ".wxml"];
    if (componentPath && template) {
      const component = getComponent(context, key, componentPath, attrs);
      const componentState = {
        scope: makeScope(component.owner), owner: component.owner, path: componentPath,
        mapping: componentMapping(context.source, componentPath), slot: { nodes: node.children, state }
      };
      vnode.component = component;
      expand(parse(template), componentState, context, vnode.children, key + "/");
    } else {
      expand(node.children, { ...state, decodeText: enabled(attrs.decode) || state.decodeText }, context, vnode.children, key + "/");
    }
  }

  function create({ page, source, path, navigate, loadComponent }) {
    const element = document.createElement("div");
    element.className = "astra-page";
    element.dataset.astraPage = path;
    const selector = '[data-astra-page="' + path + '"]';
    const context = {
      source, selector, navigate, loadComponent, instances: new Map(), componentStyles: new Map(),
      usedInstances: new Set(), destroyed: false,
      requestRender: () => {
        if (typeof page.__requestRender === "function") page.__requestRender();
        else queueMicrotask(render);
      }
    };
    const appStyles = Object.keys(source.styles || {}).filter(key => /^app(?:\.wx[\w]+)?\.wxss$/.test(key));
    appStyles.sort((a, b) => Number(a === "app.wxss") - Number(b === "app.wxss"));
    const release = appStyles.map(key => acquireStyle(source.styles[key], ".astra-page", key));
    release.push(acquireStyle(source.styles?.[path + ".wxss"], selector, path));
    const template = parse(source.templates?.[path + ".wxml"] || "");
    const mapping = componentMapping(source, path);
    let children = [];
    let rendering = false;

    function render() {
      if (context.destroyed || rendering) return;
      rendering = true;
      try {
        const vnodes = [];
        context.background = "";
        context.usedInstances.clear();
        expand(template, { scope: makeScope(page), owner: page, path, mapping }, context, vnodes);
        children = reconcile(element, children, vnodes, context);
        element.style.backgroundColor = context.background;
        for (const [key, instance] of context.instances) {
          if (!context.usedInstances.has(key)) {
            instance.active = false;
            runLifetime(instance, "detached");
            context.instances.delete(key);
          }
        }
      } finally {
        rendering = false;
      }
    }

    function destroy() {
      if (context.destroyed) return;
      context.destroyed = true;
      for (const instance of context.instances.values()) {
        instance.active = false;
        runLifetime(instance, "detached");
      }
      context.instances.clear();
      for (const record of children) removeRecord(record);
      children = [];
      element.remove();
      for (const dispose of [...release, ...context.componentStyles.values()]) dispose();
    }

    render();
    return { element, render, destroy };
  }

  window.AstraView = { create };
})();
