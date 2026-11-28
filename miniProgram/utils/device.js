"use strict";
require("../@babel/runtime/helpers/Arrayincludes");
var e = {
    PHONE: "phone", TABLET: "tablet", FOLDABLE: "foldable", DESKTOP: "desktop"
}, i = {
    MOBILE: 0, TABLET: 768, DESKTOP: 1024, LARGE: 1440
};
function s() { try {
    var s = wx.getSystemInfoSync(), o = s.model, n = s.system, t = s.platform, a = s.screenWidth, r = s.screenHeight, d = s.windowWidth, c = s.windowHeight, l = s.deviceType, T = s.pixelRatio, u = s.statusBarHeight, E = s.safeArea, p = n && n.toLowerCase().includes("harmonyos"), h = o.includes("iPad") || "ios" === t && r / a <= 1.5, L = o.toLowerCase().includes("fold") || o.toLowerCase().includes("flip") || o.toLowerCase().includes("mate x") || o.toLowerCase().includes("galaxy z"), f = e.PHONE;
    h ? f = e.TABLET : L ? f = e.FOLDABLE : "pad" === l || a >= i.TABLET ? f = e.TABLET : a >= i.DESKTOP && (f = e.DESKTOP);
    var O = "mobile";
    return a >= i.LARGE ? O = "large" : a >= i.DESKTOP ? O = "desktop" : a >= i.TABLET && (O = "tablet"), {
        model: o, system: n, platform: t, pixelRatio: T, statusBarHeight: u, safeArea: E, screenWidth: a, screenHeight: r, windowWidth: d, windowHeight: c, isHarmonyOS: p, isIPad: h, isIPhone: "ios" === t && !h, isAndroid: "android" === t, isFoldable: L, deviceType: f, isLandscape: a > r, screenSize: O, isPhone: f === e.PHONE, isTablet: f === e.TABLET || f === e.DESKTOP
    };
}
catch (i) {
    return console.error("获取设备信息失败:", i), {
        deviceType: e.PHONE, isPhone: !0, isTablet: !1, isHarmonyOS: !1, isIPad: !1, screenWidth: 375, screenHeight: 667, screenSize: "mobile", isLandscape: !1
    };
} }
module.exports = {
    DEVICE_TYPES: e, BREAKPOINTS: i, getDeviceInfo: s, calculateGridColumns: function (e) { var s = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}, o = s.mobileCols, n = void 0 === o ? 3 : o, t = s.tabletCols, a = void 0 === t ? 4 : t, r = s.desktopCols, d = void 0 === r ? 5 : r, c = s.largeCols, l = void 0 === c ? 6 : c; return e >= i.LARGE ? l : e >= i.DESKTOP ? d : e >= i.TABLET ? a : n; }, calculateFontSize: function (e, s) { return s >= i.DESKTOP ? 1.2 * e : s >= i.TABLET ? 1.1 * e : e; }, calculateSpacing: function (e, s) { return s >= i.DESKTOP ? 1.5 * e : s >= i.TABLET ? 1.2 * e : e; }, getResponsiveClassNames: function (e) { var i = ["device-" + e.deviceType]; return e.isLandscape ? i.push("landscape") : i.push("portrait"), e.isHarmonyOS && i.push("harmony-os"), e.isIPad && i.push("ipad"), i.push("screen-" + e.screenSize), i.join(" "); }, onOrientationChange: function (e) { wx.onWindowResize((function (i) { var o = s(); e({
        size: i.size, deviceInfo: o
    }); })); }, offOrientationChange: function () { wx.offWindowResize(); }
};
