# 星策 AstraPloy

星策是 Android 行测练习应用。0.3.4 使用 Kotlin Multiplatform 和 Compose Multiplatform。首页、出题、答题交互、判分、计时与历史读写位于 `shared/src/commonMain`。Android 宿主提供启动、分享、图片保存、振动、音效及本地存储。同一套共享逻辑也编译到 JVM 供自动测试运行。

在专注页点「白噪声」，可以勾选鸟鸣、流水、田野、蛐蛐、雨声和海面中的任意组合，每条音轨的滑条独立调节音量。勾选和调节立即生效，取消勾选会移除该音轨。点「完成」后继续播放，点「静音」停止全部。六份原录音都在安装包内，固定曲目循环时交叉淡化。原来的「随机」模式仍会在每首结束时按 v93 的权重重新抽曲。播放独立于专注倒计时。[曲目与来源](AMBIENT_AUDIO_CREDITS.md)

## 界面

首页、练习、记录、专注和待办共用明暗配色、导航、选择面板与反馈组件。默认、极简和夜间三种风格均可在首页切换。计时训练保留题目刺激色与答题键位，资料分析的题目、操作按钮和输入框按可用宽度排布。小屏和大字号下可滚动阅读长题目、公式和表格，填空使用练习自带的键盘。一表通算将 13 个指标排成两列，数字键盘直接写入所选字段，切换字段和收起键盘都会保留输入。

## 构建和安装

使用 JDK 17、Android SDK 36 和 Build Tools 36.0.0。安装要求 Android 10 或更新版本。

```sh
./gradlew :app:assembleDebug
./scripts/build-android.sh "$PWD/.local/artifacts/AstraPloy-KMP-0.3.4.apk"
```

正式签名位于本机 `.local/signing/`。沿用 0.1.0 的签名可覆盖安装。旧版安装过的设备在首次启动时通过系统 WebView 读取旧版本地存储，按原键和值一次性迁入 Android 私有存储。新装直接进入 Compose 首页。

## 原版一致性验证

算法基线为 `miniProgram/` 中的授权 v93 归档，保留 0.1.0 已修复的资料分析实战历史展示。原始页面、JS 及离线运行环境保存在源码仓库中用于对照。Gradle 的 Android 构建只消费 Kotlin 代码和原生资源。

```sh
./gradlew :shared:jvmTest :app:lintRelease
node --test tests/runtime.test.mjs tests/wx-platform.test.cjs
```

`tests/parity/` 下的脚本载入原页面，向 JavaScript 和 Kotlin 注入相同的随机输入。共享测试核对题面、选项顺序、答案、随机数消耗次数、完成条件、得分及历史字段。涉及随机比较器的对照以旧 APK 的 Android WebView 133 为准，可用 Node 24 重放，见 [资料分析对照记录](tests/parity/analysis-reference.md)。参考 Web 前端的浏览器回归可通过设置 `ASTRA_PLAYWRIGHT_MODULE`、`ASTRA_CHROME_PATH` 后运行 `node tests/browser-smoke.mjs`。

原福利中心的旧地址会回到练习首页。练习、成绩和 PK 的分享入口沿用原 APK。归档中数量关系的行程、工程、容斥和比例四个入口缺少目标页；组合排列的一项模板缺少被调用的生成函数。遇到缺失题源时页面会提示。图形旋转第二级遇到用尽所有不同旋转选项的对称题时，KMP 提示重试；旧版在这个分支会持续生成。客户端已移除外卖、团购和打车小程序的推广入口。现有 Android 客户端为本仓库的发布目标。九组操作差异的修复和逐项验收见 [v93 功能核验](docs/v93-feature-audit.md)。
