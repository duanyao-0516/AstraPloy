# 星策 AstraPloy

星策是独立 Android 行测训练应用。基础计算、资料分析、思维训练、数字推理沿用授权归档 v93 中可恢复的出题、判分、计时、页面和资源。练习历史留在本机，题目图片可保存到 Android 相册，口算好友挑战使用 Android 分享链接。

## 构建

需要 JDK 17、Python 3、Android SDK 36 和 Build Tools 36.0.0。Gradle 会从 `miniProgram/` 生成 WebView 资源。

```sh
./gradlew :app:assembleDebug
./scripts/build-android.sh /absolute/path/AstraPloy-0.1.0.apk
```

Release 使用本仓库 `.local/signing/` 的 AstraPloy 密钥。首次构建生成密钥，后续正式版本沿用它。安装需要 Android 10 或更新版本，以及支持现代 JavaScript 的 Android System WebView。

## 验证

```sh
node --test tests/runtime.test.mjs tests/wx-platform.test.cjs
./gradlew :app:lintRelease
```

如需运行浏览器交互测试，将 `ASTRA_PLAYWRIGHT_MODULE` 指向 Playwright Core 的 `index.mjs`，将 `ASTRA_CHROME_PATH` 指向 Chrome 可执行文件，再运行 `node tests/browser-smoke.mjs`。测试使用 v93 的实际页面和逻辑。

四个核心练习模块可离线使用。微信账号、广告、第三方小程序和外部环境音依赖微信平台或远程服务。归档提供重建的前端页面。数独结算的对错图标使用替代资源，原联系二维码未随归档提供。公式字体来自 [KaTeX v0.13.16](https://github.com/KaTeX/KaTeX/releases/tag/v0.13.16)，许可随字体存放。
