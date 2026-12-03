# 资料分析和数量关系的 v93 对照

Android 0.1.0 的原 APK SHA-256 为 `dd1422807627662bf0238f301cbae765f844d222a4d3f8e502387ba7e739818b`。在 Android 16 arm64 模拟器上，通过同签名 Android instrumentation 启动该 APK 的 MainActivity，从已经加载的 WebView 中调用 `window.MiniProgramSource.modules["pages/ziliao/xuanze/problem/index.js"]`。`navigator.userAgent` 和 `adb shell dumpsys webviewupdate` 均报告 WebView 133.0.6943.137。

本机使用 Node 24 可复现该 WebView 的短数组排序比较顺序。下面的命令直接执行归档的 JS，在终端打印原版指纹。KMP 测试以相同随机流逐字段重新计算并对照。

~~~sh
node --version
node tests/parity/analysis-choice.cjs
node tests/parity/analysis-fill.cjs
node tests/parity/quantity.cjs
./gradlew :shared:jvmTest --tests 'astraploy.analysis.*' --tests 'astraploy.quantity.*'
~~~

实战选择题以 17 个入口、3 档难度、每档 128 个随机流覆盖 6,528 题。对照字段为题型、题干、问句、公式、正确索引、四个选项、提示、完整表格和随机调用次数。旧 APK 内实测的分组指纹为：

| 入口 | WebView 133 | 入口 | WebView 133 |
| --- | --- | --- | --- |
| 随机 | d93d5550 | 基期量 | 58d27839 |
| 基期差 | 7cbef07f | 增长量 | bc58048f |
| 增长率 | b31078b7 | 间隔增长率 | 040b8033 |
| 平均数增长率 | 13180637 | 混合增长率 | fa296c79 |
| 差值增长率 | 469fad20 | 年均增长率 | 66496c05 |
| 本期比重 | 16f61881 | 基期比重 | 5e696865 |
| 两期比重差 | e034ee2a | 部分量 | 92dcfe8c |
| 平均值 | da576d92 | 增长贡献率 | 8ba625e5 |
| 拉动增长 | 33049902 | | |

填空专项覆盖 12 类、6,912 组随机输入及历史明细。数量关系覆盖 13 类入口和整卷生成，以每类 128 个随机流验证题干、选项、显示顺序、正确索引、解析、提示、失败分支和随机调用次数。三个脚本均支持 `--records` 输出按相同顺序排列的原始对照字段。

v93 的 `sort(() => Math.random() - 0.5)` 会让比较次数影响后续出题。Node 26 的短数组排序已经改变。选择题脚本运行前会用六个元素检查引擎比较顺序。
