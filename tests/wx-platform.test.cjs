const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const scriptPath = path.resolve(__dirname, '../app/src/main/assets/www/wx-platform.js');

function fixture(overrides = {}) {
    const storage = new Map();
    const listeners = new Map();
    const window = {
        localStorage: {
            getItem: key => storage.get(key) ?? null,
            setItem: (key, value) => storage.set(key, value),
            removeItem: key => storage.delete(key)
        },
        navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/ABC; wv)' },
        innerWidth: 393,
        innerHeight: 790,
        screen: { width: 393, height: 830 },
        devicePixelRatio: 3,
        document: {},
        setTimeout,
        clearTimeout,
        addEventListener: (name, listener) => listeners.set(name, listener),
        ...overrides.window
    };
    const route = { page: {}, navigation: [] };
    const host = {
        getPage: () => route.page,
        getRoot: () => route.root,
        navigate: (...args) => route.navigation.push(args),
        back: delta => route.navigation.push(['back', delta]),
        setTitle: title => route.title = title,
        setNavigationColor: options => route.navigationColor = options,
        showTabBar: visible => route.tabBarVisible = visible,
        asset: name => './mini/' + name.replace(/^\//, ''),
        ...overrides.host
    };
    vm.runInNewContext(fs.readFileSync(scriptPath, 'utf8'), { window, console });
    return { wx: window.createAstraWx(host), window, listeners, route };
}

test('stores local histories as detached JSON and reports a missing key', async () => {
    const { wx } = fixture();
    const history = [{ title: '口算', score: 12 }];
    wx.setStorageSync('history', history);
    history[0].score = 0;
    assert.equal(wx.getStorageSync('history')[0].score, 12);
    assert.equal((await wx.getStorage({ key: 'history' })).data[0].title, '口算');
    await wx.removeStorage({ key: 'history' });
    assert.equal(wx.getStorageSync('history'), '');
    await assert.rejects(wx.getStorage({ key: 'history' }), { errMsg: 'getStorage:fail data not found' });
});

test('passes original route operations and chrome updates to the host', async () => {
    const { wx, route } = fixture();
    await wx.navigateTo({ url: '../grid/grid?n=4' });
    await wx.redirectTo({ url: '../result/index' });
    await wx.switchTab({ url: '/pages/home/home' });
    await wx.navigateBack({ delta: 2 });
    await wx.setNavigationBarTitle({ title: '注意力训练' });
    await wx.setNavigationBarColor({ backgroundColor: '#243421', frontColor: '#ffffff' });
    await wx.hideTabBar();
    assert.deepEqual(route.navigation.map(([target, type]) => [target, type]), [
        ['../grid/grid?n=4', 'navigateTo'], ['../result/index', 'redirectTo'],
        ['/pages/home/home', 'switchTab'], ['back', 2]
    ]);
    assert.equal(route.title, '注意力训练');
    assert.equal(route.navigationColor.backgroundColor, '#243421');
    assert.equal(route.tabBarVisible, false);
});

test('reports Android display data and routes resize events to the active page', () => {
    const { wx, window, listeners, route } = fixture();
    route.root = { clientWidth: 390, clientHeight: 711 };
    const info = wx.getSystemInfoSync();
    assert.equal(info.model, 'Pixel 9');
    assert.equal(info.platform, 'android');
    assert.equal(info.pixelRatio, 3);
    assert.equal(info.windowHeight, 711);
    const first = route.page;
    const calls = [];
    wx.onWindowResize(event => calls.push(['first', event.size.windowWidth]));
    route.page = {};
    wx.onWindowResize(event => calls.push(['second', event.size.windowWidth]));
    route.root.clientWidth = 380;
    listeners.get('resize')();
    route.page = first;
    wx.offWindowResize();
    listeners.get('resize')();
    assert.deepEqual(calls, [['second', 380]]);
});

test('rejects remote requests and retains the source app offline ad fallback', async () => {
    const { wx } = fixture({ window: { fetch: () => assert.fail('An offline request must never call fetch') } });
    const events = [];
    await new Promise(resolve => {
        wx.request({
            url: 'https://example.com/',
            success: () => assert.fail('An offline request cannot succeed'),
            fail: result => events.push(result.errMsg),
            complete: result => {
                events.push(result.errMsg);
                resolve();
            }
        });
    });
    assert.deepEqual(events, ['request:fail unavailable offline', 'request:fail unavailable offline']);
    assert.equal(wx.createRewardedVideoAd, undefined);
    assert.equal(wx.createInterstitialAd, undefined);
});

function makeCanvas(id, width, height) {
    const calls = [];
    const ctx = {
        beginPath: () => calls.push(['beginPath']),
        clearRect: (...args) => calls.push(['clearRect', ...args]),
        moveTo: (...args) => calls.push(['moveTo', ...args]),
        lineTo: (...args) => calls.push(['lineTo', ...args]),
        stroke: () => calls.push(['stroke']),
        drawImage: (...args) => calls.push(['drawImage', ...args])
    };
    const canvas = {
        tagName: 'CANVAS',
        id,
        width: 300,
        height: 150,
        dataset: {},
        hasAttribute: () => false,
        getContext: () => ctx,
        getBoundingClientRect: () => ({ top: 4, left: 8, right: width + 8, bottom: height + 4, width, height }),
        toDataURL: () => 'data:image/png;base64,cGl4ZWxz'
    };
    return { canvas, calls, ctx };
}

test('finds a modern scoped canvas and maps its image source to local assets', async () => {
    const { canvas } = makeCanvas('shareCanvas', 750, 1000);
    const { wx, route } = fixture({ window: { Image: class {} } });
    const scope = { __root: { querySelector: selector => selector === '#shareCanvas' ? canvas : null } };
    route.root = { querySelector: () => null };
    const [result] = await new Promise(resolve => wx.createSelectorQuery().in(scope)
        .select('#shareCanvas').fields({ node: true, size: true }).exec(resolve));
    assert.equal(result.node, canvas);
    assert.equal(result.width, 750);
    assert.equal(canvas.width, 750);
    const image = canvas.createImage();
    image.src = '/images/qrcode.jpg';
    assert.equal(image.src, './mini/images/qrcode.jpg');
});

test('flushes pen drawing in bounded batches while preserving previous pixels', () => {
    const { canvas, ctx, calls } = makeCanvas('myCanvas', 393, 800);
    const { wx, route } = fixture();
    route.root = { querySelector: () => canvas };
    const pen = wx.createContext();
    pen.setStrokeStyle('#00aa00');
    pen.moveTo(1, 2);
    pen.lineTo(3, 4);
    pen.stroke();
    wx.drawCanvas({ canvasId: 'myCanvas', actions: pen.getActions(), reserve: true });
    pen.moveTo(3, 4);
    pen.lineTo(6, 7);
    pen.stroke();
    wx.drawCanvas({ canvasId: 'myCanvas', actions: pen.getActions(), reserve: true });
    assert.equal(ctx.strokeStyle, '#00aa00');
    assert.deepEqual(calls, [
        ['beginPath'], ['moveTo', 1, 2], ['lineTo', 3, 4], ['stroke'],
        ['beginPath'], ['moveTo', 3, 4], ['lineTo', 6, 7], ['stroke']
    ]);
});

test('exports an offline canvas PNG and checks the native save result', async () => {
    const { canvas } = makeCanvas('shareCanvas', 750, 1000);
    const saved = [];
    const { wx } = fixture({ window: {
        AstraAndroid: { saveImage: (...args) => saved.push(args) === 1 }
    } });
    const exported = await wx.canvasToTempFilePath({ canvas });
    assert.equal(exported.tempFilePath, 'data:image/png;base64,cGl4ZWxz');
    await wx.saveImageToPhotosAlbum({ filePath: exported.tempFilePath, name: 'practice.png' });
    assert.deepEqual(saved[0], [exported.tempFilePath, 'practice.png']);
    await assert.rejects(wx.saveImageToPhotosAlbum({ filePath: exported.tempFilePath }), {
        errMsg: 'saveImageToPhotosAlbum:fail unable to save image'
    });
});

test('invokes request failure once when a settled request is aborted', async () => {
    const { wx } = fixture();
    const failures = [];
    const task = wx.request({ fail: response => failures.push(response.errMsg) });
    await new Promise(resolve => setTimeout(resolve, 10));
    task.abort();
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.deepEqual(failures, ['request:fail unavailable offline']);
});

test('adds a local practice deep link while rejecting external and unknown routes', () => {
    const shared = [];
    const { wx, route } = fixture({
        window: { AstraAndroid: { shareText: text => shared.push(text) } },
        host: { hasRoute: route => ['/pages/calc/calc', '/pages/game/game'].includes(route) }
    });
    const practice = '/pages/calc/calc?pkData=' + encodeURIComponent(JSON.stringify({ 题目: '%' }));
    route.page.onShareAppMessage = () => ({ title: '来挑战口算', path: practice });
    wx.__shareAppMessage({});
    assert.equal(shared[0], '来挑战口算\nastraploy://practice?route=' + encodeURIComponent(practice));
    route.page.onShareAppMessage = () => ({ title: '外部', path: 'https://example.com/' });
    wx.__shareAppMessage({});
    assert.equal(shared[1], '外部');
    route.page.onShareAppMessage = () => ({ title: '未打包', path: '/pages/missing/missing' });
    wx.__shareAppMessage({});
    assert.equal(shared[2], '未打包');
    route.page.onShareAppMessage = () => ({ title: '方格训练', path: '/pages/game/game?id=3' });
    wx.__shareAppMessage({});
    assert.equal(shared[3], '方格训练\nastraploy://practice?route=%2Fpages%2Fgame%2Fgame');
});

test('writes clipboard text and reads the current system value when available', async () => {
    let clipboard = '';
    const { wx } = fixture({
        window: { navigator: { clipboard: {
            writeText: async text => { clipboard = text; },
            readText: async () => clipboard
        } } }
    });
    await wx.setClipboardData({ data: '口算练习' });
    assert.equal(clipboard, '口算练习');
    clipboard = '更新';
    assert.equal((await wx.getClipboardData()).data, '更新');
});

test('turns off a screen-on request when no native bridge is installed', async () => {
    const { wx } = fixture();
    await wx.setKeepScreenOn({ keepScreenOn: false });
    await assert.rejects(wx.setKeepScreenOn({ keepScreenOn: true }), {
        errMsg: 'setKeepScreenOn:fail unavailable on this device'
    });
});

test('records a legacy canvas before rendering and resolves it in the owning page at draw', async () => {
    const { wx, route } = fixture();
    const owner = makeCanvas('ringCanvas', 375, 170);
    const other = makeCanvas('ringCanvas', 375, 170);
    let mounted;
    route.root = { querySelector: () => mounted };
    const legacy = wx.createCanvasContext('ringCanvas');
    legacy.fillRect(0, 0, 10, 10);
    await new Promise(resolve => legacy.draw(true, resolve));

    mounted = owner.canvas;
    route.root = { querySelector: () => other.canvas };
    legacy.moveTo(0, 0);
    legacy.lineTo(10, 10);
    legacy.stroke();
    await new Promise(resolve => legacy.draw(true, resolve));
    assert.deepEqual(owner.calls, [
        ['beginPath'], ['moveTo', 0, 0], ['lineTo', 10, 10], ['stroke']
    ]);
    assert.deepEqual(other.calls, []);
});
