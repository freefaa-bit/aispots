# AI SPOTs Design Pack

本目录用于存放 AI SPOTs 的确认版设计稿与细节设计稿。设计基准来自用户确认过的整体设计图，后续前端、交互、组件、PWA 和音频能力均以这里为准。

## 文件索引
- [00-confirmed-overall-design.md](./00-confirmed-overall-design.md)：整体设计稿归档与核心设计结论
- [01-design-system.md](./01-design-system.md)：颜色、字体、间距、圆角、图标、卡片与底栏规范
- [02-today-page.md](./02-today-page.md)：Today 页面细节设计稿
- [03-archive-page.md](./03-archive-page.md)：Archive 页面细节设计稿
- [04-detail-page.md](./04-detail-page.md)：Topic Detail 页面细节设计稿
- [05-audio-and-media.md](./05-audio-and-media.md)：音频播放、后台播放、锁屏、蓝牙与 Media Session 设计
- [06-components-and-states.md](./06-components-and-states.md)：通用组件、加载、空状态、错误、收藏、搜索等状态
- [07-implementation-handoff.md](./07-implementation-handoff.md)：开发交接清单与页面拆分建议

## 设计优先级
1. 一屏一卡片，Today 页面保持沉浸式音频 Feed。
2. Archive 用于回看历史，强调日期分组、快速扫描、可播放。
3. Detail Page 承载长摘要、来源、外链与长音频回放。
4. 所有页面保持黑色极简、轻科技感、低干扰。
5. 音频状态必须清晰：播放中、暂停、缓存、网络延迟、TTS 生成中。

