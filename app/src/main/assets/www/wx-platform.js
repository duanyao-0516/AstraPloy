(function (window) {
    'use strict';

    const document = window.document;
    const offline = 'unavailable offline';
    const maxPracticeLinkLength = 128 * 1024;
    const pkRoute = '/pages/calc/calc?pkData=';
    const canvasMethods = [
        'arc', 'arcTo', 'beginPath', 'bezierCurveTo', 'clearRect', 'clip', 'closePath',
        'drawImage', 'fill', 'fillRect', 'fillText', 'lineTo', 'moveTo',
        'quadraticCurveTo', 'rect', 'restore', 'rotate', 'save', 'scale', 'setLineDash',
        'setTransform', 'stroke', 'strokeRect', 'strokeText', 'transform', 'translate'
    ];
    const canvasProperties = [
        'fillStyle', 'globalAlpha', 'globalCompositeOperation', 'lineCap', 'lineDashOffset',
        'lineJoin', 'lineWidth', 'miterLimit', 'shadowBlur', 'shadowColor', 'shadowOffsetX',
        'shadowOffsetY', 'strokeStyle', 'textAlign', 'textBaseline'
    ];

    function result(name, options, work) {
        const respond = (ok, payload) => {
            const response = ok
                ? { ...payload, errMsg: name + ':ok' }
                : { errMsg: name + ':fail ' + (payload?.message || String(payload)) };
            const callback = ok ? options?.success : options?.fail;
            if (options && (options.success || options.fail || options.complete)) {
                try {
                    callback?.(response);
                } finally {
                    options.complete?.(response);
                }
                return response;
            }
            if (!ok) throw response;
            return response;
        };

        let operation;
        try {
            operation = work();
        } catch (error) {
            operation = Promise.reject(error);
        }
        return Promise.resolve(operation).then(
            value => respond(true, value),
            error => respond(false, error)
        );
    }

    function eventChannel(page) {
        const pages = new WeakMap();
        const global = new Set();

        function currentListeners() {
            const active = page();
            if (!active || typeof active !== 'object') return global;
            if (!pages.has(active)) pages.set(active, new Set());
            return pages.get(active);
        }

        return {
            on(listener) {
                if (typeof listener === 'function') currentListeners().add(listener);
            },
            off(listener) {
                if (typeof listener === 'function') currentListeners().delete(listener);
                else currentListeners().clear();
            },
            emit(event) {
                for (const listener of [...new Set([...global, ...currentListeners()])]) {
                    try {
                        listener(event);
                    } catch (error) {
                        console.error(error);
                    }
                }
            }
        };
    }

    function createAnimation(options = {}) {
        const actions = [];
        let styles = {};
        let transforms = [];
        const animation = {};
        for (const name of ['opacity', 'backgroundColor', 'width', 'height', 'top', 'right', 'bottom', 'left']) {
            animation[name] = value => {
                styles[name] = typeof value === 'number' && name !== 'opacity' ? value + 'px' : value;
                return animation;
            };
        }
        for (const name of [
            'matrix', 'matrix3d', 'rotate', 'rotateX', 'rotateY', 'rotateZ', 'scale',
            'scaleX', 'scaleY', 'scaleZ', 'scale3d', 'skew', 'skewX', 'skewY',
            'translate', 'translateX', 'translateY', 'translateZ', 'translate3d'
        ]) {
            animation[name] = (...values) => {
                const unit = /^(rotate|skew)/.test(name) ? 'deg' : name.startsWith('translate') ? 'px' : '';
                transforms.push(name + '(' + values.map(value => typeof value === 'number' ? value + unit : value).join(', ') + ')');
                return animation;
            };
        }
        animation.step = (step = {}) => {
            actions.push({
                duration: 400, delay: 0, timingFunction: 'linear', transformOrigin: '50% 50% 0',
                ...options, ...step, styles, transforms
            });
            styles = {};
            transforms = [];
            return animation;
        };
        animation.export = () => ({ actions: actions.splice(0) });
        return animation;
    }

    function createLegacyContext(draw) {
        let commands = [];
        const context = {};
        for (const method of canvasMethods) {
            context[method] = (...args) => commands.push({ method, args });
        }
        for (const property of canvasProperties) {
            const set = value => commands.push({ property, value });
            context['set' + property[0].toUpperCase() + property.slice(1)] = set;
            Object.defineProperty(context, property, { set });
        }
        context.setFontSize = size => commands.push({ property: 'font', value: size + 'px sans-serif' });
        context.getActions = () => {
            const batch = commands;
            commands = [];
            return batch;
        };
        context.draw = (reserve = false, callback) => draw?.(context.getActions(), reserve, callback);
        return context;
    }

    function createAstraWx(host) {
        const root = () => host.getRoot?.();
        const page = () => host.getPage?.();
        const bridge = () => window.AstraAndroid;
        const resizeEvents = eventChannel(page);
        const hideEvents = eventChannel(page);
        const showEvents = eventChannel(page);
        const preparedCanvases = new WeakSet();
        const canvasQueue = new WeakMap();
        const albumScope = 'scope.writePhotosAlbum';
        const storagePrefix = 'astra.wx:';
        let hidden = false;
        let modal;
        let toast;
        let toastTimer;
        let loading;
        let navigationLoading;
        let clipboardData;

        function systemInfo() {
            const userAgent = window.navigator?.userAgent || '';
            const android = /Android\s+([^;\)]+)/.exec(userAgent);
            const model = /Android[^;\)]+;\s*([^;\)]+?)\s+Build\//.exec(userAgent)?.[1] || 'Android';
            const innerWidth = window.innerWidth || 375;
            const innerHeight = window.innerHeight || 667;
            const windowWidth = root()?.clientWidth || innerWidth;
            const windowHeight = root()?.clientHeight || innerHeight;
            const screenWidth = Math.max(innerWidth, window.screen?.width || 0);
            const screenHeight = Math.max(innerHeight, window.screen?.height || 0);
            return {
                model, brand: model.split(' ')[0], system: android ? 'Android ' + android[1] : 'Android',
                platform: 'android', AppPlatform: 'android', language: window.navigator?.language || 'zh_CN',
                deviceType: Math.min(screenWidth, screenHeight) >= 768 ? 'pad' : 'phone',
                windowWidth, windowHeight, screenWidth, screenHeight,
                pixelRatio: window.devicePixelRatio || 1, statusBarHeight: 0,
                deviceOrientation: innerWidth > innerHeight ? 'landscape' : 'portrait',
                safeArea: { left: 0, top: 0, right: windowWidth, bottom: windowHeight, width: windowWidth, height: windowHeight }
            };
        }

        window.addEventListener('resize', () => {
            const { windowWidth, windowHeight, screenWidth, screenHeight } = systemInfo();
            resizeEvents.emit({ size: { windowWidth, windowHeight, screenWidth, screenHeight } });
        });

        function scopeRoot(scope) {
            return scope?.__root || root() || document;
        }

        function localAsset(path) {
            if (typeof path !== 'string' || !path || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) {
                throw new Error(offline);
            }
            const resolved = host.asset(path);
            if (!resolved) throw new Error('local asset not found');
            return resolved;
        }

        function prepareCanvas(canvas, readSize = false) {
            if (!canvas || canvas.tagName !== 'CANVAS') return canvas;
            if (!preparedCanvases.has(canvas)) {
                preparedCanvases.add(canvas);
                canvas.createImage = () => {
                    const image = new window.Image();
                    let source = '';
                    Object.defineProperty(image, 'src', {
                        get: () => source,
                        set(path) {
                            try {
                                source = localAsset(path);
                                image.setAttribute?.('src', source);
                            } catch (error) {
                                window.setTimeout(() => image.onerror?.(error), 0);
                            }
                        }
                    });
                    return image;
                };
                if (readSize) sizeCanvas(canvas);
            }
            return canvas;
        }

        function sizeCanvas(canvas) {
            const bounds = canvas.getBoundingClientRect();
            const width = Math.round(bounds.width);
            const height = Math.round(bounds.height);
            if (width > 0 && canvas.width !== width && !canvas.hasAttribute('data-explicit-width')) canvas.width = width;
            if (height > 0 && canvas.height !== height && !canvas.hasAttribute('data-explicit-height')) canvas.height = height;
        }

        function findCanvas(id, container = scopeRoot()) {
            if (!id || container.isConnected === false) return null;
            const name = String(id).replace(/["\\]/g, '\\$&');
            return prepareCanvas(container.querySelector?.(
                'canvas[data-canvas-id="' + name + '"], canvas[canvas-id="' + name + '"], canvas[canvasid="' + name + '"], canvas[id="' + name + '"]'
            ));
        }

        function scrollContainer() {
            for (let target = root(); target && target !== document.body; target = target.parentElement) {
                if (/(auto|scroll)/.test(window.getComputedStyle(target).overflowY)) return target;
            }
            return window;
        }

        function queryFields(element, requested) {
            if (!element) return null;
            const value = {};
            const viewport = element === window;
            if (requested.id) value.id = element.id || '';
            if (requested.dataset) value.dataset = { ...element.dataset };
            if (requested.node && !viewport) value.node = prepareCanvas(element, true);
            if (requested.rect || requested.size) {
                const { windowWidth, windowHeight } = systemInfo();
                const box = viewport
                    ? { left: 0, top: 0, right: windowWidth, bottom: windowHeight, width: windowWidth, height: windowHeight }
                    : element.getBoundingClientRect();
                if (requested.rect) Object.assign(value, { left: box.left, top: box.top, right: box.right, bottom: box.bottom });
                if (requested.size) Object.assign(value, { width: box.width, height: box.height });
            }
            if (requested.scrollOffset) {
                value.scrollTop = viewport ? window.scrollY || 0 : element.scrollTop;
                value.scrollLeft = viewport ? window.scrollX || 0 : element.scrollLeft;
            }
            for (const property of requested.properties || []) value[property] = element[property];
            if (requested.computedStyle && !viewport) {
                const style = window.getComputedStyle(element);
                for (const name of requested.computedStyle) value[name] = style.getPropertyValue(name);
            }
            return value;
        }

        function createSelectorQuery() {
            let scope = scopeRoot();
            const queries = [];
            const query = {
                in(component) { scope = scopeRoot(component); return query; },
                select(selector) { return reference(selector, false); },
                selectAll(selector) { return reference(selector, true); },
                selectViewport() { return reference(null, false); },
                exec(callback) {
                    const pending = queries.splice(0);
                    window.setTimeout(() => callback?.(pending.map(load => load())), 0);
                    return query;
                }
            };

            function reference(selector, all) {
                function fields(requested, callback) {
                    queries.push(() => {
                        let selected;
                        if (selector == null) selected = queryFields(scrollContainer(), requested);
                        else if (all) selected = Array.from(scope.querySelectorAll(selector), item => queryFields(item, requested));
                        else selected = queryFields(scope.querySelector(selector), requested);
                        callback?.(selected);
                        return selected;
                    });
                    return query;
                }

                return {
                    fields,
                    boundingClientRect: callback => fields({ id: true, dataset: true, rect: true, size: true }, callback),
                    scrollOffset: callback => fields({ id: true, dataset: true, scrollOffset: true }, callback),
                    node: callback => fields({ node: true }, callback)
                };
            }

            return query;
        }

        function imageFrom(path) {
            return new Promise((resolve, reject) => {
                const image = new window.Image();
                image.onload = () => resolve(image);
                image.onerror = () => reject(new Error('unable to load local canvas image'));
                image.src = localAsset(path);
            });
        }

        function drawCommands(canvas, commands, reserve, callback) {
            if (!canvas) {
                if (callback) window.setTimeout(callback, 0);
                return;
            }
            const apply = entries => {
                sizeCanvas(canvas);
                const ctx = canvas.getContext('2d');
                if (!reserve) ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.beginPath();
                for (const { property, value, method, args } of entries) {
                    if (property) ctx[property] = value;
                    else ctx[method](...args);
                }
            };
            const previous = canvasQueue.get(canvas);
            const hasImage = commands.some(entry => entry.method === 'drawImage' && typeof entry.args[0] === 'string');
            function done(error) {
                if (error) console.error(error);
                if (callback) window.setTimeout(callback, 0);
            }
            if (!previous && !hasImage) {
                apply(commands);
                done();
                return;
            }

            const pending = Promise.resolve(previous).then(async () => {
                const entries = await Promise.all(commands.map(async command => {
                    if (command.method !== 'drawImage' || typeof command.args[0] !== 'string') return command;
                    const [src, ...args] = command.args;
                    try {
                        return { ...command, args: [await imageFrom(src), ...args] };
                    } catch (error) {
                        console.error(error);
                        return null;
                    }
                }));
                apply(entries.filter(Boolean));
            }).then(() => done(), done);

            canvasQueue.set(canvas, pending);
            pending.then(() => {
                if (canvasQueue.get(canvas) === pending) canvasQueue.delete(canvas);
            });
        }

        function exportCanvas(options, scope) {
            return result('canvasToTempFilePath', options, async () => {
                const source = options.canvas || findCanvas(options.canvasId, scopeRoot(scope));
                if (!source) throw new Error('canvas not found');
                await canvasQueue.get(source);
                const { x = 0, y = 0, width = source.width - x, height = source.height - y } = options;
                let canvas = source;
                if (x || y || width !== source.width || height !== source.height || options.destWidth || options.destHeight) {
                    canvas = document.createElement('canvas');
                    canvas.width = options.destWidth || width;
                    canvas.height = options.destHeight || height;
                    canvas.getContext('2d').drawImage(source, x, y, width, height, 0, 0, canvas.width, canvas.height);
                }
                const type = options.fileType === 'jpg' || options.fileType === 'jpeg' ? 'image/jpeg' : 'image/png';
                const tempFilePath = canvas.toDataURL(type, options.quality);
                if (!/^data:image\/(png|jpeg);base64,/.test(tempFilePath)) throw new Error('unable to encode image');
                return { tempFilePath };
            });
        }

        function imagePayload(path) {
            if (typeof path !== 'string' || !/^data:image\/(png|jpeg);base64,/.test(path)) {
                throw new Error('invalid local image');
            }
            return path;
        }

        function saveImage(path, name) {
            if (bridge()?.saveImage?.(imagePayload(path), name || 'AstraPloy') !== true) {
                throw new Error('unable to save image');
            }
        }

        function element(tag, styles, attrs = {}) {
            const node = document.createElement(tag);
            Object.assign(node.style, styles);
            for (const name of Object.keys(attrs)) node.setAttribute(name, attrs[name]);
            return node;
        }

        function dismissModal() {
            if (!modal) return false;
            modal.close('cancel');
            return true;
        }

        function dialog(options, actions) {
            dismissModal();
            return new Promise(resolve => {
                const shade = element('div', {
                    position: 'fixed', inset: '0', zIndex: '20000', display: 'grid', placeItems: 'center',
                    padding: '20px', background: 'rgba(0,0,0,.5)', boxSizing: 'border-box'
                });
                const box = element('section', {
                    width: 'min(100%, 340px)', maxHeight: '85vh', overflow: 'auto', padding: '20px',
                    color: '#222', background: '#fff', borderRadius: '12px', boxSizing: 'border-box',
                    font: '16px system-ui, sans-serif'
                }, { role: 'dialog', 'aria-modal': 'true', 'aria-label': options.title || '提示' });
                const title = element('h2', { margin: '0 0 12px', fontSize: '18px' });
                title.textContent = options.title || '提示';
                box.append(title);
                if (options.content) {
                    const content = element('div', { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: '1.55' });
                    content.textContent = options.content;
                    box.append(content);
                }
                if (options.image) {
                    const image = element('img', { display: 'block', maxWidth: '100%', maxHeight: '50vh', margin: '0 auto', objectFit: 'contain' });
                    image.src = options.image;
                    image.alt = '待分享图片';
                    box.append(image);
                }
                const buttons = element('div', { display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap', marginTop: '16px' });
                const previousFocus = document.activeElement;
                function close(choice) {
                    shade.remove();
                    modal = null;
                    previousFocus?.focus?.();
                    resolve(choice);
                }
                for (const { label, value, color } of actions) {
                    const button = element('button', {
                        background: '#f4f5f5', color: color || '#167849', border: '0', borderRadius: '6px',
                        font: 'inherit', padding: '9px 12px', margin: '0', minHeight: '44px', cursor: 'pointer'
                    }, { type: 'button' });
                    button.textContent = label;
                    button.addEventListener('click', () => close(value));
                    buttons.append(button);
                }
                box.append(buttons);
                shade.append(box);
                shade.addEventListener('keydown', event => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        close('cancel');
                    }
                });
                document.body.append(shade);
                modal = { close };
                buttons.lastElementChild?.focus();
            });
        }

        function feedback(text, mask, role, zIndex) {
            const wrapper = element('div', {
                position: 'fixed', inset: '0', zIndex: String(zIndex), display: 'grid',
                placeItems: 'center', pointerEvents: mask ? 'auto' : 'none'
            }, { role, 'aria-live': 'polite' });
            const content = element('div', {
                background: 'rgba(25,25,25,.9)', color: '#fff', padding: '13px 18px', borderRadius: '9px',
                maxWidth: 'min(75vw, 320px)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
                textAlign: 'center', font: '14px system-ui, sans-serif'
            });
            content.textContent = text;
            wrapper.append(content);
            document.body.append(wrapper);
            return wrapper;
        }

        function showToast(options) {
            toast?.remove();
            window.clearTimeout(toastTimer);
            toast = feedback(options.title || '', options.mask, 'status', 20002);
            toastTimer = window.setTimeout(() => {
                toast.remove();
                toast = null;
            }, options.duration ?? 1500);
        }

        function storageName(key) {
            return storagePrefix + key;
        }

        function getStored(key) {
            const stored = window.localStorage.getItem(storageName(key));
            return stored === null ? { found: false, data: '' } : { found: true, data: JSON.parse(stored) };
        }

        function setStored(key, data) {
            const encoded = JSON.stringify(data);
            if (encoded === undefined) throw new Error('invalid storage value');
            window.localStorage.setItem(storageName(key), encoded);
        }

        function unavailable(name, options, message = offline) {
            return result(name, options, () => { throw new Error(message); });
        }

        function navigate(name, options) {
            return result(name, options, () => {
                const moved = name === 'navigateBack'
                    ? host.back(Number(options?.delta) || 1)
                    : host.navigate(options?.url, name, options);
                if (moved === false) throw new Error('page unavailable');
                return moved;
            });
        }

        function audioManager() {
            const player = new window.Audio();
            let current = '';
            const stopListeners = new Set();
            const endedListeners = new Set();
            player.addEventListener('ended', () => endedListeners.forEach(listener => listener()));
            const stop = () => {
                player.pause();
                if (player.readyState > 0) player.currentTime = 0;
                current = '';
                stopListeners.forEach(listener => listener());
            };
            return {
                get src() { return current; },
                set src(path) {
                    try {
                        player.src = localAsset(path);
                        current = path;
                        player.play()?.catch(() => showToast({ title: '音频暂时无法播放' }));
                    } catch {
                        stop();
                        showToast({ title: '离线版无法播放该环境音' });
                    }
                },
                play: () => player.play(),
                pause: () => player.pause(),
                stop,
                onStop: listener => stopListeners.add(listener),
                onEnded: listener => endedListeners.add(listener)
            };
        }

        let backgroundAudio;
        function settings() {
            return { authSetting: { [albumScope]: typeof bridge()?.saveImage === 'function' } };
        }

        function vibrate(time) {
            if (typeof bridge()?.vibrate === 'function') bridge().vibrate(time);
            else window.navigator?.vibrate?.(time);
        }

        async function copyText(text) {
            try {
                await window.navigator.clipboard.writeText(text);
            } catch {
                const previousFocus = document.activeElement;
                const field = element('textarea', { position: 'fixed', opacity: '0' }, { readonly: '' });
                field.value = text;
                document.body.append(field);
                try {
                    field.select();
                    if (!document.execCommand?.('copy')) throw new Error('clipboard unavailable');
                } finally {
                    field.remove();
                    previousFocus?.focus?.();
                }
            }
            clipboardData = text;
        }

        function shareAppMessage(target, from = 'button') {
            try {
                const content = page()?.onShareAppMessage?.({ target, from });
                const link = practiceLink(content?.path);
                const title = content?.title || document.title || '行测小助手';
                const text = link ? title + '\n' + link : title;
                if (typeof bridge()?.shareText === 'function') bridge().shareText(text);
                else if (window.navigator?.share) window.navigator.share({ text }).catch(() => {});
                else showToast({ title: '本设备无法打开分享菜单' });
            } catch (error) {
                console.error(error);
                showToast({ title: '分享失败' });
            }
        }

        function practiceLink(route) {
            if (typeof route !== 'string' || route.length > maxPracticeLinkLength) return '';
            const [path] = route.split(/[?#]/, 1);
            if (path.length > 256 || !/^\/(?:pages|package-shutui)(?:\/[\w-]+){2,}$/.test(path)) return '';
            if (host.hasRoute && !host.hasRoute(path)) return '';
            if (route.startsWith(pkRoute)) {
                const payload = route.slice(pkRoute.length);
                if (!/^%7B(?:%[\da-fA-F]{2}|[\da-zA-Z!()*'._~-])*%7D$/.test(payload)) return '';
            } else {
                route = path;
            }
            const link = 'astraploy://practice?route=' + encodeURIComponent(route);
            return link.length <= maxPracticeLinkLength ? link : '';
        }

        const wx = {
            getStorageSync(key) { return getStored(key).data; },
            setStorageSync: setStored,
            removeStorageSync(key) { window.localStorage.removeItem(storageName(key)); },
            getStorage(options) {
                return result('getStorage', options, () => {
                    const { found, data } = getStored(options.key);
                    if (!found) throw new Error('data not found');
                    return { data };
                });
            },
            setStorage: options => result('setStorage', options, () => setStored(options.key, options.data)),
            removeStorage: options => result('removeStorage', options, () => wx.removeStorageSync(options.key)),

            getSystemInfoSync: systemInfo,
            getSystemInfo: options => result('getSystemInfo', options, systemInfo),
            onWindowResize: resizeEvents.on,
            offWindowResize: resizeEvents.off,
            onAppHide: hideEvents.on,
            offAppHide: hideEvents.off,
            onAppShow: showEvents.on,
            offAppShow: showEvents.off,

            navigateTo: options => navigate('navigateTo', options),
            redirectTo: options => navigate('redirectTo', options),
            switchTab: options => navigate('switchTab', options),
            reLaunch: options => navigate('reLaunch', options),
            navigateBack: options => navigate('navigateBack', options),
            setNavigationBarTitle: options => result('setNavigationBarTitle', options, () => { host.setTitle(options.title); }),
            setNavigationBarColor: options => result('setNavigationBarColor', options, () => { host.setNavigationColor(options); }),
            showTabBar: options => result('showTabBar', options, () => { host.showTabBar(true); }),
            hideTabBar: options => result('hideTabBar', options, () => { host.showTabBar(false); }),
            showNavigationBarLoading: options => result('showNavigationBarLoading', options, () => {
                navigationLoading?.remove();
                navigationLoading = element('progress', {
                    position: 'fixed', top: '0', left: '0', right: '0', zIndex: '15000', width: '100%', height: '3px'
                }, { 'aria-label': '正在加载' });
                document.body.append(navigationLoading);
            }),
            hideNavigationBarLoading: options => result('hideNavigationBarLoading', options, () => {
                navigationLoading?.remove();
                navigationLoading = null;
            }),
            pageScrollTo: options => result('pageScrollTo', options, () => {
                const scroller = scrollContainer();
                let top = options.scrollTop;
                if (options.selector) {
                    const target = scopeRoot().querySelector(options.selector);
                    if (!target) throw new Error('target not found');
                    const offset = scroller === window ? window.scrollY || 0 : scroller.scrollTop;
                    const origin = scroller === window ? 0 : scroller.getBoundingClientRect().top;
                    top = target.getBoundingClientRect().top + offset - origin;
                }
                scroller.scrollTo({ top: (Number(top) || 0) + (Number(options.offsetTop) || 0), behavior: options.duration === 0 ? 'instant' : 'smooth' });
            }),

            createSelectorQuery,
            createAnimation,
            createContext: () => createLegacyContext(),
            createCanvasContext(id, scope) {
                const container = scopeRoot(scope);
                return createLegacyContext((commands, reserve, callback) => {
                    drawCommands(findCanvas(id, container), commands, reserve, callback);
                });
            },
            drawCanvas({ canvasId, actions = [], reserve = false }) {
                drawCommands(findCanvas(canvasId), actions, reserve);
            },
            canvasToTempFilePath: exportCanvas,

            showModal: options => result('showModal', options, async () => {
                const actions = [];
                if (options.showCancel !== false) actions.push({ label: options.cancelText || '取消', value: 'cancel', color: options.cancelColor });
                actions.push({ label: options.confirmText || '确定', value: 'confirm', color: options.confirmColor });
                const choice = await dialog(options, actions);
                return { confirm: choice === 'confirm', cancel: choice === 'cancel' };
            }),
            showToast: options => result('showToast', options, () => showToast(options)),
            hideToast: options => result('hideToast', options, () => {
                window.clearTimeout(toastTimer);
                toast?.remove();
                toast = null;
            }),
            showLoading: options => result('showLoading', options, () => {
                loading?.remove();
                loading = feedback(options.title || '正在加载', options.mask, 'status', 20001);
            }),
            hideLoading: options => result('hideLoading', options, () => {
                loading?.remove();
                loading = null;
            }),

            saveImageToPhotosAlbum: options => result('saveImageToPhotosAlbum', options, () => saveImage(options.filePath, options.name)),
            showShareImageMenu: options => result('showShareImageMenu', options, async () => {
                const image = imagePayload(options.path);
                const actions = [{ label: '关闭', value: 'cancel' }];
                if (typeof bridge()?.saveImage === 'function') actions.push({ label: '保存到相册', value: 'save' });
                if (typeof bridge()?.shareImage === 'function') actions.push({ label: '分享', value: 'share' });
                const choice = await dialog({ title: '分享图片', image }, actions);
                if (choice === 'cancel') throw new Error('cancel');
                if (choice === 'save') saveImage(image, options.name);
                else if (choice === 'share' && bridge().shareImage(image, options.name || 'AstraPloy') !== true) {
                    throw new Error('unable to share image');
                }
            }),
            getSetting: options => result('getSetting', options, settings),
            openSetting: options => result('openSetting', options, settings),
            authorize(options) {
                if (options.scope !== albumScope || !settings().authSetting[albumScope]) return unavailable('authorize', options);
                return result('authorize', options, () => {});
            },
            setKeepScreenOn: options => result('setKeepScreenOn', options, () => {
                const enabled = Boolean(options.keepScreenOn);
                if (typeof bridge()?.keepScreenOn === 'function') bridge().keepScreenOn(enabled);
                else if (enabled) throw new Error('unavailable on this device');
            }),
            vibrateShort: options => result('vibrateShort', options, () => vibrate(35)),
            vibrateLong: options => result('vibrateLong', options, () => vibrate(400)),
            getBackgroundAudioManager() {
                backgroundAudio ||= audioManager();
                return backgroundAudio;
            },
            setClipboardData: options => result('setClipboardData', options, () => copyText(String(options.data))),
            getClipboardData: options => result('getClipboardData', options, async () => {
                try {
                    return { data: await window.navigator.clipboard.readText() };
                } catch {
                    if (clipboardData === undefined) throw new Error('clipboard unavailable');
                    return { data: clipboardData };
                }
            }),
            arrayBufferToBase64(buffer) {
                let text = '';
                for (const value of new Uint8Array(buffer)) text += String.fromCharCode(value);
                return window.btoa(text);
            },
            canIUse(feature) {
                if (feature === 'canvas.type.2d') return true;
                return typeof wx[feature] === 'function' && !['login', 'request', 'getUserInfo', 'navigateToMiniProgram', 'chooseImage', 'getFileSystemManager'].includes(feature);
            },

            request(options = {}) {
                let pending = true;
                const callbackOptions = options.success || options.fail || options.complete ? options : { complete() {} };
                const timer = window.setTimeout(() => {
                    pending = false;
                    unavailable('request', callbackOptions);
                }, 0);
                return {
                    abort() {
                        if (!pending) return;
                        pending = false;
                        window.clearTimeout(timer);
                        unavailable('request', callbackOptions, 'abort');
                    }
                };
            },
            login: options => unavailable('login', options),
            getUserInfo: options => unavailable('getUserInfo', options),
            navigateToMiniProgram(options = {}) {
                if (!options.fail) showToast({ title: '离线版无法打开其他小程序' });
                return unavailable('navigateToMiniProgram', { ...options, fail: options.fail || (() => {}) });
            },
            chooseImage: options => unavailable('chooseImage', options),
            getFileSystemManager() {
                return { readFileSync() { throw new Error('file system access unavailable'); } };
            },

            __dismissOverlay: dismissModal,
            __shareAppMessage: shareAppMessage,
            __setAppHidden(value) {
                if (hidden === Boolean(value)) return;
                hidden = Boolean(value);
                (hidden ? hideEvents : showEvents).emit({});
            },
            __playLocalAudio(path) {
                return new window.Audio(localAsset(path)).play();
            }
        };

        return wx;
    }

    window.createAstraWx = createAstraWx;
})(window);
