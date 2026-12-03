# 专注时钟环境音来源

项目方于 2026 年 12 月 3 日确认已获得将这六份酷我原录音随星策 APK 分发、供用户离线播放的授权。安装包直接使用 v93 选定的完整 MP3。随机模式从这六首中选曲。原版选项、顺序及源地址见[专注时钟原始配置](miniProgram/pages/tomato/index/index.js)。

| 选项 | 酷我资源 ID | 曲名 | 酷我页面署名 | 时长 | 包内音频文件 |
|---|---|---|---|---:|---|
| 鸟鸣 | [252259305](https://www.kuwo.cn/play_detail/252259305) | 鸟之森林 | 颂钵观想冥坐 | 2:02.154 | [ambient_birds.mp3](shared/src/androidMain/res/raw/ambient_birds.mp3) |
| 流水 | [308036856](https://www.kuwo.cn/play_detail/308036856) | 流水聲， 白噪音 (放松， 减压， 睡眠， 冥想) | 水声 | 5:40.742 | [ambient_stream.mp3](shared/src/androidMain/res/raw/ambient_stream.mp3) |
| 田野 | [145325287](https://www.kuwo.cn/play_detail/145325287) | 田间蝉鸣 | 巍乐 | 3:50.201 | [ambient_field.mp3](shared/src/androidMain/res/raw/ambient_field.mp3) |
| 蛐蛐 | [217335159](https://www.kuwo.cn/play_detail/217335159) | 蛐蛐 | 光喜 | 2:01.022 | [ambient_crickets.mp3](shared/src/androidMain/res/raw/ambient_crickets.mp3) |
| 雨声 | [298088419](https://www.kuwo.cn/play_detail/298088419) | 暴雨 | 雨声&自然声带&自然之声保护区 | 3:20.000 | [ambient_rain.mp3](shared/src/androidMain/res/raw/ambient_rain.mp3) |
| 海面 | [210869976](https://www.kuwo.cn/play_detail/210869976) | 海浪（白噪音） | 森林 | 2:24.000 | [ambient_sea.mp3](shared/src/androidMain/res/raw/ambient_sea.mp3) |

录音保留原始曲目标签。鸟鸣、海面的 MP3 分别署名「白噪音 (冥想白噪音ASMR)」和「森林乐团」，上表记录核对当天的酷我曲目页署名。蛐蛐的 MP3 无曲名与作者标签，表中采用酷我曲目页信息。

系统播放卡沿用 v93 的选项名和「专注时钟」署名。v93 单独引用的封面图地址在核对时返回 HTTP 404，归档中也未找到这张图，播放卡使用系统默认外观。

0.3.2 的手动混音可同时选择六条录音。首次播放保留原始开头。循环时使用每条录音各自的首尾衔接位置，避开编码填充和近静音尾段，再用 250 毫秒交叉淡化接回开头。所有声部在同一立体声输出中相加，多轨同时达到高峰时会平滑限幅。调到 0% 可以继续拖回音量；取消勾选会释放该轨的解码资源。重新勾选会恢复本次应用会话中为该轨设置的音量。

## 文件校验

2026 年 12 月 3 日，原配置的 HTTP 地址及对应 HTTPS 地址均返回了相同的完整文件。文件长度与服务器分段响应声明的总长一致，六份文件均通过 FFmpeg 全轨解码。全部为 44.1 kHz 双声道 MPEG Layer III，蛐蛐为 96 kb/s，其余为 128 kb/s。

| 文件 | 字节数 | SHA-256 |
|---|---:|---|
| ambient_birds.mp3 | 1955873 | `9d8cca8ad7d4b4f1a92391e9804f0578987844b13030cafb80fb29905ac2d5a5` |
| ambient_stream.mp3 | 5453347 | `71e37768b500a1c7873db20ea6adc6a4be45c913afe455b2ed7138b42628dae8` |
| ambient_field.mp3 | 3684508 | `a6f3b243cb66a36a0ba94f7febb6837388149a339bb29e2bc0a1db5ed12268ff` |
| ambient_crickets.mp3 | 1453058 | `3729188d73eea4264dc5c2847858b9f6df32c4408c43345c8e7b7c92839d0a7d` |
| ambient_rain.mp3 | 3201369 | `2501a60dd72d9fad164a437f188e763ef9fb3424738c59d985fde27de6cf9df6` |
| ambient_sea.mp3 | 2305246 | `5eceda97b56986309119c4706c55195337be7ec4d00ba427ca859221a067e9a8` |
