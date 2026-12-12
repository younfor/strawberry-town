# 草莓小镇 · 美女换装游戏（卡通）

孩子给小兔准备生日派对，依次换装、购物、煮汤、烤蛋糕和做冰淇淋。前四关各有两道汉字识别题和一道英语听力题，答对后解锁下一关。家长可以挑选易混淆的字，首页可以单独玩「来和米」。

![草莓小镇地图](shots/home.jpg)

## 在电脑上玩

在仓库根目录运行以下命令。已用 Node.js 22 验证。网页构建只用到 Node.js 内置模块，图片和语音随仓库提供。

```sh
node build.cjs
```

用浏览器打开生成的 `game.html` 即可离线游戏。运行 `node src/guide.cjs` 可以生成带逐关截图、汉字检索和中英文点读的 `guide.html`。

本地存档包含已解锁的关卡、搭配、最近 24 张游戏合影和学习记录。浏览器与安卓应用各自保存进度。游戏不需要登录，不录音，也不会上传学习记录。

## 构建 Android 应用

应用使用系统 WebView 加载同一份网页。包名为 `cn.strawberrytown.dressparty`，最低 Android 8.0，建议使用更新的系统 WebView。已在 Android 14 模拟器上测试。

在 macOS 或 Linux 上准备 Node.js、JDK 17 或 18、Bash、zip、OpenSSL 和 Android SDK。设置 `ANDROID_HOME`，安装 SDK Platform 36 和 Build Tools 35.0.0。

```sh
bash package.sh
```

脚本构建网页、打包资源、编译 Java 并验证签名，输出 `dist/StrawberryTown.apk`。

**签名与升级**　首次运行时脚本默认生成本机签名，保存在已忽略的 `android/private/`。要覆盖安装已有版本，需沿用原签名。可以用环境变量 `STRAWBERRY_KEY_DIR` 指定存放原始 `release.jks` 和 `pass` 的目录，密钥别名为 `strawberry`。请单独备份密钥和密码，勿提交到 Git。

## 游戏和学习内容

| 模块 | 位置 |
| --- | --- |
| 小镇地图、音效、存档和触摸交互 | `src/core.js` |
| 衣橱、超市、厨房、蛋糕 | `src/play.js` |
| 冰淇淋、生日派对和相册 | `src/party.js` |
| 变字游戏、学习屋、关卡问答和复习 | `src/study.js`、`src/parent.js` |
| 33 组共 810 个汉字、26 个字母、60 个英文单词 | `src/data.js`、`src/bank.js`、`src/extension.js` |
| 横竖屏样式 | `src/style.css` |
| Android 入口与清单 | `android/src/Game.java`、`android/AndroidManifest.xml` |
| 游戏图片、离线配音、手册截图 | `assets/`、`edge/`、`shots/` |

## 测试和更新素材

先执行 `npm ci` 安装开发依赖，再按需要执行以下命令。

- `npm test` 使用本机 Google Chrome 与 Playwright 测试桌面和触屏尺寸的五关流程、语音播放、家长选字和存档。测试截图写到 `test-results/`。
- `node bank.cjs` 按 `groups.txt` 重新生成字库。词语默认取首字，前缀减号表示取末字。调整题库顺序时要同步检查音频编号、已有存档和出题逻辑。
- `node pack.cjs` 从 `art/` 的插画原图生成 WebP 素材。插画使用内置 imagegen 生成，提示词在 `prompts.json`。
- 如需重新合成语音，在独立 Python 3.12 环境中执行 `python -m pip install -r requirements.txt`、`node edge.cjs` 和 `python edge.py`。这一步会联网向微软语音服务发送待朗读的文本，并更新 `edge/` 中的音频。游戏运行和常规构建均不需要这一步。中文使用晓晓，英语使用 Jenny。更新后请抽听多音字和单个英文字母。

![换装界面](shots/dress.jpg)
