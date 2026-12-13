# 儿童中英游戏 · 草莓小镇

孩子给小兔准备生日派对，依次换装、购物、煮汤、烤蛋糕和做冰淇淋。前四关各有两道汉字识别题和两道英语听力题，答对后解锁下一关。家长可以挑选易混淆的字，在「辨字屋」玩「来和米」「在和里」和形近字对照。

![草莓小镇地图](../shots/home.jpg)

## 1.2.0 新玩法

- 首页的「英语听说」直达听单词。前四关和探索岛的徽章问答均为两道识字与两道英语交替。水果消消乐先听英文找水果，之后用点击或滑动交换相邻水果。
- 家长中心的学习记录可看学过、认对、易错、到期。单字详情展示答题和误选记录，可直接练习。

- 从「探索岛 → 直接做冰淇淋」开始量取原料、加热、降温、冷藏、调味、搅冻和装饰。独立玩法不改变主线通关状态。星星小铺提供六款可以反复使用的配料。
- 探索岛还有草莓农场、彩陶工坊和海底巡游。按手势塑形的陶器由 Three.js 生成旋转曲面。WebGL 2 无法启动时改用 Canvas 绘制。厨房有清洗蔬菜、模拟加热和盛汤步骤。
- 810 字提供笔画回放，34 组有配音的对照练习。选错时记录目标字与误选字，显示字形、读音和例词，再隐藏提示。家长能查看每个字的复习时间。
- 新字或到期字第一次独立答对得一颗星，提前练不跳级。复习间隔为 19 分钟、63 分钟、525 分钟、1 天、2 天、6 天、31 天，此后每隔 31 天。答错重置为 19 分钟。到期优先，其次是家长选的新字，旧版缺少时间戳的已学字进入待复习队列。
- 排序采用艾宾浩斯 1885 年的节省量函数，使用距上次学习的分钟数计算当前节省量与该阶段到期节省量的比值，优先比值低的字。函数和时间点见[原始实验的复现分析](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0120644)。把观测时间用作复习间隔是游戏设计选择。鼓励孩子先主动回想，再听提示，参见[学龄前儿童间隔回想研究](https://pubmed.ncbi.nlm.nih.gov/17616915/)。

## 安装和更新

[下载最新版 APK](https://github.com/younfor/strawberry-town/releases/latest/download/StrawberryTown.apk) · [下载 ZIP](https://github.com/younfor/strawberry-town/releases/latest/download/StrawberryTown-Android.zip) · [版本记录](https://github.com/younfor/strawberry-town/releases)

如果手机里已有 1.0，先下载新 APK 并直接覆盖安装。请勿先卸载，以免丢失相册和游戏进度。如果接收工具给安装包额外加上了后缀，可以用 ZIP 解压后安装。

从 1.1.0 开始，打开或回到应用时会在后台检查更新。成功检查后的 6 小时内不会自动重复请求。发现新版时，首页「家长」按钮显示红点。打开「家长」，点标题右侧的版本按钮，即可手动检查或下载。从 1.2.0 起，在不计流量的 Wi-Fi 上会自动下载签名包，按需取用其中的游戏内容。回到没有弹窗的小镇首页后自动切换。若原生程序变更，需要家长在安卓系统提示下确认安装。若网络不可用，仍可正常游戏。

检查更新通过 HTTPS 读取 GitHub Releases 的 `update.json`，失败时尝试同一仓库的 `downloads` 分支。请求不携带相册、答题记录或选字。更新程序只接受与本机版本包名和签名相同、版本号更高且文件大小和 SHA-256 匹配的 APK。网页与 Android 的存档相互独立，换设备不会自动迁移进度。

在验证包名、版本、长度、摘要和签名之后，更新器还会比对已安装版本与下载包的 classes.dex、入口网页摘要。仅在一致时读取 assets/content-v1.js，不运行下载包内的安卓程序。每次启动重新验证，本地内容无效时回退到内置版本。首次加载后仍沿用原来的网页地址与本地存档。程序版本以系统设置为准，游戏内容版本显示在家长中心。

## 在电脑上玩

在仓库根目录运行以下命令。已用 Node.js 22 验证。首次构建需安装依赖，图片和语音随仓库提供。

```sh
npm ci
node build.cjs
node trial.cjs
```

用浏览器打开生成的 `game.html` 即可离线游戏。`dist/IceCream.html` 提供独立的冰淇淋试玩存档。运行 `node src/guide.cjs` 可以生成带逐关截图、汉字检索和中英文点读的 `guide.html`。

本地存档包含已解锁的关卡、搭配、最近 24 张游戏合影和学习记录。浏览器与安卓应用各自保存进度。游戏不需要登录，不录音，也不会上传学习记录。

## 构建 Android 应用

应用使用系统 WebView 加载同一份网页。包名为 `cn.strawberrytown.dressparty`，最低 Android 8.0，建议使用更新的系统 WebView。已在 Android 14 模拟器上测试。

从 1.1.2 起，竖屏按实际可用高度排版，背景延伸至屏幕边缘，游戏控件避开前置摄像头。验收时采用国行荣耀 400 Pro 的 1264 × 2736 分辨率，在 Android 模拟器中以 460 dpi 及顶部 128 像素的模拟摄像头区域检查布局。这里的屏幕密度和摄像头区域是测试设置，MagicOS 的安装与权限界面仍需真机验证。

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
| 逐字复习与辨字屋 | `src/memory.js`、`src/compare.js`、`src/lines.js` |
| 厨房、探索岛、陶艺 | `src/kitchen.js`、`src/island.js`、`src/pottery.mjs` |
| 横竖屏样式 | `src/style.css`、`src/adventure.css` |
| Android 入口与清单 | `android/src/Game.java`、`android/AndroidManifest.xml` |
| 游戏图片、离线配音、手册截图 | `assets/`、`edge/`、`shots/` |

## 插画与第三方组件

新增插画通过内置 imagegen 生成，原始图集和标题在 `art/`，提示词见 [workshop-prompts.json](../art/workshop-prompts.json)。运行 `node workshop-art.cjs` 以生成单个游戏资源。

[Three.js](https://github.com/mrdoob/three.js) 采用 MIT 许可。笔画数据来自 [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data) 和 Make Me a Hanzi。构建时选取 810 个字的笔画路径，许可沿用 Arphic Public License。依赖版本由锁文件确定，`build.cjs` 在离线文件中嵌入许可全文及变更说明。

## 测试和更新素材

先执行 `npm ci` 安装开发依赖，再按需要执行以下命令。

- `npm test` 使用本机 Google Chrome 与 Playwright，在 1200 × 800、390 × 844 和 1264 × 2736 三种尺寸下测试五关流程、语音播放、家长选字和存档。最后一组还会检查摄像头区域、画面边缘、按钮点击位置以及蛋筒和衣橱等物品是否被面板遮挡。该组截图保存在 `test-results/1264x2736-*.jpg`。
- `node bank.cjs` 按 `groups.txt` 重新生成字库。词语默认取首字，前缀减号表示取末字。调整题库顺序时要同步检查音频编号、已有存档和出题逻辑。
- `node pack.cjs` 从 `art/` 的插画原图生成 WebP 素材。插画使用内置 imagegen 生成，提示词在 `prompts.json`。
- 如需重新合成语音，在独立 Python 3.12 环境中执行 `python -m pip install -r requirements.txt`、`node edge.cjs` 和 `python edge.py`。这一步会联网向微软语音服务发送待朗读的文本，并更新 `edge/` 中的音频。游戏运行和常规构建均不需要这一步。中文使用晓晓，英语使用 Jenny。更新后请抽听多音字和单个英文字母。

![换装界面](../shots/dress.jpg)

## GitHub 自动打包

日常推送 main、提交 PR 或手动运行 [Build and test](https://github.com/younfor/strawberry-town/actions/workflows/build.yml) 会运行浏览器测试，生成独立包名的预览 APK、离线网页和手册。预览包使用临时签名，不访问正式凭据，也不能覆盖手机上的正式版。

### 发布正式版

1. 更新 `package.json`、`package-lock.json` 和 `android/AndroidManifest.xml` 的三段式版本号，并增加 Android versionCode。合入 main。
2. 在该提交上运行 `bash publish.sh` 检查版本，再运行 `bash publish.sh --publish`。也可以直接推送指向同一提交的 `v主版本.次版本.修订号` 标签。脚本只检查版本和推送标签，本机不需要 Android SDK 或签名文件。
3. [Signed Android release](https://github.com/younfor/strawberry-town/actions/workflows/publish.yml) 校验 main 提交和版本，跑完整游戏测试并编译正式包。只有全部通过才会启用独立的签名任务。签名任务从构建产物取 APK，不检出项目源码，不安装 npm 依赖。它核对包名、版本和签名证书，输出 APK、ZIP 和 `update.json`。
4. 发布任务先建草稿并回下载验证，随后公开为最新版，同步 `downloads` 备用分支。只有该任务可以写入仓库。发布后核对 [更新清单](https://github.com/younfor/strawberry-town/releases/latest/download/update.json) 与 [APK](https://github.com/younfor/strawberry-town/releases/latest/download/StrawberryTown.apk) 的 SHA-256、版本及文件大小。

### 维护签名

- 使用 GitHub 环境 `android-release`，仅允许版本标签，不允许普通分支。环境机密 `ANDROID_STORE_B64` 保存独立密码保护的 PKCS#12 副本的 Base64，`ANDROID_STORE_PASSWORD` 保存对应密码。签名别名为 `strawberry`。保管好离线原件和备份。不要把这些内容提交到 Git 或放进构建产物。
- 签名凭据缺失和证书不符都会令任务失败，不会回退到调试签名。排查权限和环境设置后，可以重跑失败的任务。已公开的版本不要移动标签或替换签名。
- 本地 `bash package.sh --unsigned` 仅用于检查未签名的正式包。`bash package.sh --preview` 用于独立试装。Android 只自动加载经校验且与当前原生程序兼容的内容。
