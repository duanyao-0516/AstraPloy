# 星策 v93 功能核验

## 0.3.2 修复与验收

下表记录的 9 组差异均已在 0.3.2 修复。验收使用正式签名包，从原版入口逐项操作，再与 v93 布局、事件、分享文字或振动请求对照。

| 项目 | 正式包验收 |
| --- | --- |
| 公式模式偷看、隐藏 | 四个底栏按钮齐全，重复点击、切题和另一种题面模式均已验证。 |
| 三种填空乱序键盘 | 逐键输入与屏幕键位一致，重开保持本次布局，倒序优先。 |
| 切后台退出确认 | 分别验证普通 1-back、2-back、旧独立 N-back、资料实战的取消和确定。普通速算继续保留题面；取消确认后也保留已打开的草稿。 |
| 即时成绩题号与单位 | 逐题显示题号；选项、「你的选择」与「正确选项」分别按原模板附加单位。已验证拉动增长、差值增长率和两期比重差的正逆分支。 |
| 资料实战分享 | Android 接收端实收原版选题邀请、带本次用时和答对数的成绩文本以及可打开的链接。 |
| 速算历史页分享 | 默认指向舒尔特入口；生成 PK 后，右上分享携带相同挑战和十道题；重新进入历史页恢复默认。 |
| 开启振动提示 | 顶部展示原文「专注计时完成后，将会振动提醒」，约 1.2 秒后淡出。关闭时不出现。 |
| 清除专注记录 | 确认清除后出现「已清空」，Android 记录的振动请求为 35 毫秒。 |
| 填空触控笔模式 | 数字键和草稿入口分别复测手指、Android 笔输入、滑出及取消。实体手写笔手感待实机体验。 |

资料分析的 5 组及其余 4 组分别保存了正式包实屏、动作记录和 Android 接收结果。出题与计分另有共享测试及正式包指令比对。资料分析验收（本机记录 `.local/032-qa/analysis/README.md`） · 弹窗、提示、振动和 PK 验收（本机记录 `.local/032-qa/behavior/95538144/README.md`） · 核心算法比对（本机记录 `.local/032-qa/algorithm-review/core-95538144.json`）

同一正式包还在断网 Android 模拟器上实测了混音。雨声音量从 100% 调到 32% 时，系统回录里雨声振幅降到原来的约 31%，流水保持在原来的约 99%。六条音轨依次移除时，活跃解码器从 6 减到 0，最后的录音样本为零。六轨同时播放跨过各自循环点时，系统回录里均能识别到原录音尾部与开头的交叠。小米 17 已从 0.3.0 覆盖安装同一签名包，初装时间保留，手机上的文件摘要与模拟器验收包一致。音量回录（本机记录 `.local/032-qa/mixer/95538144/levels-waveform.json`） · 六轨循环回录（本机记录 `.local/032-qa/mixer/95538144/verified-loops.json`） · 小米安装记录（本机记录 `.local/032-qa/xiaomi-installed.json`）

## 0.3.1 及以前的核验基线

本次对照 v93 小程序、运行这份归档的旧 Android 版，以及星策 KMP 0.3.0 的代码和实屏记录。下表列出 9 组常用操作差异，其中影响日常练习最大的是资料实战的公式模式缺少查看答案、三种资料填空没有沿用乱序键盘，以及部分测验切到后台后少一次退出确认。0.3.1 补齐了专注白噪音和从播放通知返回当前页面的行为。表内差异在 0.3.1 中仍待处理。[算法与历史基线](../README.md#原版一致性验证)

## 从首页可以遇到的差异

| 怎么遇到 | 旧版行为 | KMP 0.3.0 行为与依据 |
| --- | --- | --- |
| 资料分析 → 实战题 → 直接显示公式 → 开始答题 | 底栏同时显示「偷看答案」和「隐藏答案」。点前者显示本题正确选项，点后者收起。 | 公式模式只剩「提交练习」「重新开始」。文字图表模式仍能查看、隐藏答案。旧版布局和最终包界面树均能复核。[原控件](../miniProgram/pages/ziliao/xuanze/problem/index.wxml#L99) · [原响应](../miniProgram/pages/ziliao/xuanze/problem/index.js#L258) · [KMP 底栏](../shared/src/commonMain/kotlin/astraploy/analysis/ChoicePages.kt#L91) |
| 基础计算 → 键盘选「乱序」，再进入资料填空的「分数计算（分子＜分母）」「分数计算（分子＞分母）」或「基期比重」，并保持填空的键盘布局为正序 | 进入这三种题时会读取基础计算保存的模式，打乱 1 至 9 的位置，0 固定。若填空同时选了倒序，则倒序覆盖乱序。 | 基础计算会保存「乱序」，这三种填空只读取填空的倒序开关，数字仍按固定顺序排列。[速算设置](../shared/src/commonMain/kotlin/astraploy/arithmetic/ArithmeticScreen.kt#L153) · [原版读取](../miniProgram/pages/ziliao/fenshu/fenshu.js#L31) · [原排序算法](../miniProgram/pages/ziliao/fenshu/fenshu.js#L140) · [KMP 填空键位](../shared/src/commonMain/kotlin/astraploy/analysis/FillScreen.kt#L94) |
| 资料实战答题、基础计算 1-back／2-back 答题时切到其它应用，再返回 | 旧 Android 在页面隐藏时通知答题页；未结束且尚未确认退出时，页面会打开退出确认。普通速算使用同一页面的 normal 模式时没有注册该监听。另一个仅内部注册的旧 N-back 页也有这个确认。 | KMP 各页将退出确认绑定在返回动作上，应用退到后台时没有相应的答题页回调。原事件探针实际触发过 normal、1-back、旧 N-back 2-back 和资料实战；普通入口 2-back 的结果按与 1-back 共用的注册条件判定。[旧安卓通知顺序](../tests/reference/www/runtime.js#L436) · [原速算](../miniProgram/pages/calc/calc.js#L55) · [原独立 N-back](../miniProgram/pages/calcnback/calc.js#L46) · [原资料实战](../miniProgram/pages/ziliao/xuanze/problem/index.js#L40) · [KMP 速算](../shared/src/commonMain/kotlin/astraploy/arithmetic/ArithmeticScreen.kt#L112) · [KMP 资料](../shared/src/commonMain/kotlin/astraploy/analysis/AnalysisScreen.kt#L69) |
| 资料实战 → 交卷 → 按题回看成绩 | 每条显示「第 N 题」。结果中的「你的选择」「正确选项」按题型补单位，例如增长率显示 %，两期比重差显示「个百分点」。 | 即时成绩页省略每题序号，两行答案只显示数值。历史明细仍有题号。这里影响复盘信息，未发现这几行显示差异会改写得分。[原题号](../miniProgram/pages/ziliao/xuanze/result/index.wxml#L9) · [原答案单位](../miniProgram/pages/ziliao/xuanze/result/index.wxml#L41) · [KMP 成绩](../shared/src/commonMain/kotlin/astraploy/analysis/ChoicePages.kt#L118) |
| 资料实战 → 交卷 → 点右上角分享 | 旧安卓分享文字带「X 秒答对 Y 题，快来试试吧！」及可回到星策首页的链接。实战选题页另有邀请语。 | 成绩页和选题页都发送「星策 AstraPloy」。接收人在成绩分享中看不到用时、答对数，也没有打开首页的链接。[原成绩分享](../miniProgram/pages/ziliao/xuanze/result/index.js#L51) · [原选题分享](../miniProgram/pages/ziliao/xuanze/index/index.js#L58) · [旧安卓生成链接](../tests/reference/www/wx-platform.js#L584) · [KMP 成绩导航](../shared/src/commonMain/kotlin/astraploy/analysis/AnalysisWidgets.kt#L33) · [现行 KMP 选题导航](../shared/src/commonMain/kotlin/astraploy/analysis/AnalysisMenus.kt#L66) · [默认分享文字](../shared/src/commonMain/kotlin/astraploy/ui/Controls.kt#L34) |
| 基础计算 → 历史记录 → 点右上角分享，或先点一条可用记录的 PK 后再点右上分享 | 默认分享「速算练习」并指向原来的舒尔特入口。准备过 PK 后，同一历史页右上角可以再次分享刚才的挑战。 | 右上角始终分享基础计算选题页。记录上的 PK 按钮本身仍能发起挑战，不同之处在于历史页右上角分享的目标。[原 PK 准备](../miniProgram/pages/calchistory/history.js#L249) · [原分享目标](../miniProgram/pages/calchistory/history.js#L272) · [KMP 右上分享](../shared/src/commonMain/kotlin/astraploy/arithmetic/ArithmeticScreen.kt#L149) · [KMP 记录上的 PK](../shared/src/commonMain/kotlin/astraploy/arithmetic/ArithmeticScreen.kt#L273) |
| 专注 → 设置 → 把「振动」由关切到开 | 显示「专注计时完成后，将会振动提醒」，约 1.2 秒后开始淡出，再过 0.3 秒消失。 | 设置会保存，开启提示缺失。[原事件](../miniProgram/pages/tomato/setting/setmore/setmore.js#L9) · [原提示文案](../miniProgram/pages/tomato/setting/setmore/setmore.wxml#L35) · [KMP 设置](../shared/src/commonMain/kotlin/astraploy/focus/FocusScreen.kt#L127) |
| 专注 → 记录 → 清除记录 → 确定 | 旧安卓请求短震 35 毫秒。 | 清空和「已清空」反馈都保留，KMP 请求长震 400 毫秒。这里核对的是向 Android 请求的时长，实际体感取决于设备。[原清除动作](../miniProgram/pages/tomato/logs/logs.js#L36) · [旧安卓长短震](../tests/reference/www/wx-platform.js#L730) · [KMP 记录清除](../shared/src/commonMain/kotlin/astraploy/focus/FocusScreen.kt#L108) · [KMP Android 振动](../shared/src/androidMain/kotlin/astraploy/platform/PracticeActivity.kt#L108) |
| 资料填空 → 切换「触控笔模式」→ 进入分数计算等填空，用数字键或打开草稿 | 原页面读取开关，按控件在点击事件和手指或笔抬起事件之间切换。 | 开关会保存，但填空数字键和草稿入口始终使用同一种点击方式。速算等其它模块仍会读取同一设置。手写笔型号、手指滑出按钮后抬起等情形尚未做实物测试。[原填空读取](../miniProgram/pages/ziliao/fenshu/fenshu.js#L31) · [原事件分支](../miniProgram/pages/ziliao/fenshu/fenshu.wxml#L38) · [KMP 保存](../shared/src/commonMain/kotlin/astraploy/analysis/FillScreen.kt#L24) · [现行填空按键](../shared/src/commonMain/kotlin/astraploy/analysis/FillExerciseLayout.kt) · [草稿入口](../shared/src/commonMain/kotlin/astraploy/analysis/AnalysisDrawing.kt#L70) |

## 专注与首页的其它差异

- **待办清单。** 原版的输入法「完成」和添加按钮均会新建非空任务。KMP 只有「添加」按钮会保存任务。原版清除已完成项会显示「已清除」，KMP 执行了删除、写日志，但缺少反馈。原版全选、清除两处短震在 KMP 也变为 400 毫秒。待办页虽已注册，两版的专注主页都只显示「记录」「设置」，普通用户没有从这里进入待办的按钮。[原输入与提示](../miniProgram/pages/tomato/todos/todos.wxml#L3) · [原添加与清除](../miniProgram/pages/tomato/todos/todos.js#L19) · [原专注首页](../miniProgram/pages/tomato/index/index.wxml#L1) · [KMP 待办](../shared/src/commonMain/kotlin/astraploy/focus/TodoScreen.kt#L38) · [KMP 专注首页](../shared/src/commonMain/kotlin/astraploy/focus/FocusClock.kt#L95)
- **专注任务名的提示动画。** 学习或休息倒计时进行中，旧版每秒让任务名的透明度降至 20% 再恢复，两段各用 450 毫秒。KMP 持续显示任务名及「中」或「已完成！」，没有该变化。开始、结束与记录仍能操作。[原动画](../miniProgram/pages/tomato/index/index.js#L28) · [原绑定](../miniProgram/pages/tomato/index/index.wxml#L39) · [KMP 任务名](../shared/src/commonMain/kotlin/astraploy/focus/FocusClock.kt#L63)
- **首页元宵横幅。** v93 仅在北京时间 2026 年 3 月 3 日指定时段展示「元宵节快乐」；KMP 首页没有这段日期判断。该固定日期已过。v93 虽然也计算了春节标记，首页模板实际使用的是元宵标记。[原日期判断](../miniProgram/pages/home/home.js#L18) · [原首页横幅](../miniProgram/pages/home/home.wxml#L4) · [KMP 首页](../shared/src/commonMain/kotlin/astraploy/HomeScreen.kt#L83)

## 归档缺源、离线宿主和原有行为

- **数量关系。** 行程、工程、容斥、和差倍比四个按钮在 v93 能看到，但对应题页不在归档。排列组合可正常练习，其中综合题的一个分支调用未提供的生成函数。KMP 允许重试；既有实测中重试后进入正常题，选择、判题和下一题均通过。[原四个入口](../miniProgram/pages/quantity/index.js#L9) · [原缺失调用](../miniProgram/pages/quantity/permutation/index.js#L152) · [KMP 提示和重试](../shared/src/commonMain/kotlin/astraploy/quantity/QuantityScreen.kt#L72) · 重试逐步实测（本机记录 `.local/delight-qa/runs/quantity-final-c7324a136bad/retry-chain.json`）
- **图形旋转。** 原菜单中标有「建设中」的关卡会提示尚未开放。另有第二级对称题可能耗尽不同的旋转选项，旧版会继续尝试生成，KMP 检测到耗尽后允许重试。这项恢复措施已有单独记录。[原未开放关卡](../miniProgram/pages/youxi/rotate/rotate.js#L44) · [原第二级生成](../miniProgram/pages/youxi/rotate/rotate.js#L263) · [KMP 耗尽检测](../shared/src/commonMain/kotlin/astraploy/thinking/Rotation.kt#L161) · [KMP 重试](../shared/src/commonMain/kotlin/astraploy/thinking/Rotation.kt#L338)
- **微信及第三方服务。** 券包等入口依赖微信打开其它小程序。旧 Android 宿主已把这项调用转成离线提示，微信账号和远程请求也有相同的宿主限制。速算导出次数到顶后，在无激励广告对象时，v93 本身就会直接解锁更多次数。KMP 沿用了这个离线分支。[旧 Android 接口](../tests/reference/www/wx-platform.js#L750) · [原广告回退](../miniProgram/pages/choose/choose.js#L312) · [KMP 解锁](../shared/src/commonMain/kotlin/astraploy/arithmetic/ArithmeticChooser.kt#L291)
- **专注音效及计时。** 两版虽会保存「音效」开关，到时播放提示音的代码都没有检查它。两版也都仅在四舍五入后的剩余秒数刚好等于零时完成；如果计时回调跨过这一秒，代码缺少补判。切回首页旧 Android 会卸载页面并销毁计时器。这些情况应与本次确认的振动提示、短震差异分别处理。[原计时判断](../miniProgram/pages/tomato/index/index.js#L42) · [旧安卓提示音](../tests/reference/www/runtime.js#L275) · [旧安卓切换页签](../tests/reference/www/runtime.js#L378) · [KMP 计时](../shared/src/commonMain/kotlin/astraploy/focus/FocusScreen.kt#L66)

## 验证范围

已有 Android 记录覆盖 63 个注册入口、8 个公开入口、235 项页面状态和 268 项弹窗或反馈。在另一次升级实测中，旧版普通速算的 9/10 成绩和十题明细都在新版读回。资料实战公式页的默认主题即有直接对照。旧版底栏有四个按钮，最终包的文字树中只有两个。此前页面验收只断言了「提交练习」「重新开始」等基础内容，因而这一处通过了当时的检查。旧版底栏实屏（本机记录 `.local/ui-parity/analysis/reference/default-choice-formula.png`） · 最终包同页实屏（本机记录 `.local/delight-qa/runs/final-pages-c732-complete/entries/default-choice-formula.png`） · 最终包按钮文字（本机记录 `.local/delight-qa/runs/final-pages-c732-complete/entries/default-choice-formula.txt`） · 既有验收范围（本机记录 `.local/delight-qa/验收记录.md#L67`） · 升级取证（本机记录 `.local/delight-qa/runs/upgrade-final-c732/README.md`）

另从正式 0.1.0 APK 提取页面逻辑做本地重放。固定随机数为 0.51 时，三种分数填空共用的乱序算法生成 1、6、2、8、3、7、4、9、5、0；开启倒序后生成 7、8、9、4、5、6、1、2、3、0。隐藏应用的四个结果也已按旧宿主的通知顺序重放。本轮没有操作真机。分享差异依据发送的文字与目标地址确认，尚未在第三方应用实际接收；振动体感、真实手写笔、不同 Android 系统切后台及分屏时序也未逐机验证。数字推理、思维游戏和其余测验已有出题及交互回归，本次未穷举所有随机种子、异常数据或授权失败分支。[原版算法对照工具](../tests/parity/) · [Android 参考运行环境](../tests/reference/www/)
