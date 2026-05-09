# Implementation Handoff

## 推荐信息架构
```text
app/
  page.tsx                  Today
  archive/page.tsx           Archive
  topic/[id]/page.tsx        Detail
components/
  app-shell.tsx
  bottom-tabs.tsx
  brand-header.tsx
  topic-card-large.tsx
  topic-row.tsx
  audio-player.tsx
  audio-waveform.tsx
  external-link-sheet.tsx
  empty-state.tsx
  skeletons.tsx
lib/
  audio/
    audio-store.ts
    media-session.ts
    preload.ts
  data/
    feed.ts
    archive.ts
    topics.ts
  pwa/
    register-service-worker.ts
```

## MVP 页面验收
### Today
- 一屏一张大卡片。
- 页面主体不纵向滚动。
- 上下滑可切换 Topic。
- 点击播放/暂停有效。
- 播放完自动下一条。
- 点击卡片进入 Detail。
- 底部 Today Tab 选中。

### Archive
- 页面可纵向滚动。
- 日期分组展示最近 30 天。
- 最近日期默认展开。
- 点击 Topic 行播放或进入 Detail。
- 支持搜索态、空状态、加载态。
- 底部 Archive Tab 选中。

### Detail
- 展示封面、标题、长摘要、原文链接、YouTube/X 链接。
- 音频可播放和暂停。
- 外链打开前有确认。
- 返回后保留来源页面上下文。

## 数据字段需求
前端至少需要：
```ts
type Topic = {
  id: string;
  feedId: string;
  date: string;
  index: number;
  title: string;
  shortSummary: string;
  longSummary: string;
  audioUrl: string;
  longAudioUrl?: string;
  imageUrl: string;
  personality: string;
  personalityAvatarUrls?: string[];
  sourceUrl?: string;
  youtubeUrl?: string;
  xUrl?: string;
  durationSeconds: number;
  createdAt: string;
};
```

## 开发顺序
1. 建立 Next.js + Tailwind + PWA 基础工程。
2. 完成设计系统 token 和全局布局。
3. 用 mock data 实现 Today 页面。
4. 接入统一 Audio Store 和 Media Session。
5. 实现 Archive 页面和搜索/空/加载状态。
6. 实现 Detail Page、音频浮层和外链确认。
7. 接入真实 Feed JSON。
8. 接入 MiniMax TTS 音频 URL。
9. 做移动端真机测试：后台播放、锁屏、蓝牙。

## 视觉 QA 清单
- 黑色背景不是纯灰 UI，整体必须保持深色科技感。
- Today 页面首屏不能出现列表感。
- 卡片标题在所有封面图上都可读。
- 底部 Tab 不遮挡音频控件。
- 长标题不溢出、不压住按钮。
- Archive 骨架屏不显得过亮。
- 搜索键盘弹起后结果可见。
- Detail 外链浮层不遮住主要操作。

## 交互 QA 清单
- 播放和进入详情的点击区域不冲突。
- Today 滑动时音频状态正确切换。
- 当前音频结束后能自动下一条。
- Archive 播放不会自动滚动页面。
- 锁屏播放/暂停能同步页面状态。
- 离线时已缓存内容可见。
- 音频失败有重试或跳过路径。

