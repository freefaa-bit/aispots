# Components And States

## 全局组件
### App Shell
- 黑色背景
- 移动端最大宽度可限制为 430px
- 桌面端居中显示
- 支持 safe area

### Bottom Tabs
- 仅两个 Tab：Today / Archive
- 高度：64px + safe area
- 未选中：低亮灰色
- 选中：白色文字 + 品牌蓝图标点亮
- 页面滚动时固定底部

### Brand Header
- 左侧 AI SPOTs
- 可搭配声波 logo
- 右侧音频状态图标
- 在 Today 卡片中叠加显示；在 Archive 中作为页面顶部元素

### Topic Card Large
- 用于 Today。
- 图片全铺。
- 底部渐层承载标题、摘要、音频控件。
- 支持播放、暂停、收藏、点击进入详情。

### Topic Row
- 用于 Archive。
- 左侧缩略图。
- 中部标题与辅助信息。
- 右侧播放按钮和时长。
- 行高建议 64-76px。

### Audio Waveform
- 可先用 CSS 伪波形实现 MVP。
- 播放中动态跳动。
- 缓冲时局部 shimmer。
- 暂停时静态。

### Icon Button
- 尺寸：40 x 40px
- 点击热区不小于 40px
- 圆形或透明背景
- 激活态使用品牌蓝/紫

## 页面状态
### Loading
- 使用骨架屏，不使用大面积 spinner。
- Today：卡片图片骨架 + 标题骨架 + 波形骨架。
- Archive：日期骨架 + 列表骨架。
- Detail：封面骨架 + 正文骨架。

### Empty
- 文案短，不解释太多。
- Today：「今天还没有新的 AI 速报」
- Archive：「暂无内容」
- Search：「没有找到相关内容」

### Error
- 音频错误：显示在播放器区域。
- 内容错误：页面中央显示重试按钮。
- 外链错误：toast 弱提示。

### Offline
- PWA 离线时显示顶部弱提示。
- 已缓存内容仍可浏览。
- 未缓存音频禁用播放。

### TTS Generating
- 播放按钮禁用。
- 展示「TTS 生成中」。
- 可保留文字摘要。
- 后台轮询或下次打开刷新。

### Network Delay
- 播放区显示缓冲动画。
- 不弹大弹窗。
- 超过 8 秒仍无法播放时显示重试。

## 本地匿名能力
### 收藏
- 使用本地存储保存 Topic ID。
- 未登录，不同步。
- 清除浏览器数据后收藏消失。

### 播放进度
- 可本地记录最近播放 Topic 和进度。
- Today 自动播放优先从当前会话状态继续。
- Archive/Detail 可恢复上次进度。

### 最近访问
- 可选记录最近打开的 Detail，用于优化返回体验。

