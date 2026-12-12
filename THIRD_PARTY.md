# 组件和素材

- 游戏使用 [Three.js](https://github.com/mrdoob/three.js) 绘制陶器，适用 MIT 许可。
- 笔画来自 [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data) 与 Make Me a Hanzi。构建时筛选 810 字的笔画数据并转成路径数组，沿用 Arphic Public License。两项运行时许可全文与修改说明随游戏内嵌。
- [原有插画](prompts.json)及[新增插画](art/workshop-prompts.json)使用内置 imagegen 生成。[插画原图](art/)与导出脚本一同保存。
- 离线语音由微软语音服务合成，中文使用晓晓，英文使用 Jenny。本项目不对第三方服务、语音或素材另行授予使用许可。
- 构建和测试用工具的版本及许可可查看 [npm 锁文件](package-lock.json)和各工具自带的许可文件。
