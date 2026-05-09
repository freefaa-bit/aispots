# Design System

## 画布与设备
- 主要设备：移动端 390 x 844 逻辑像素
- 设计策略：Mobile-first，桌面端居中模拟手机宽度
- 安全区：顶部和底部适配 iOS safe area
- 页面背景：全局纯黑或近黑，不使用大面积彩色渐变

## 色彩
| Token | 用途 | 色值 |
|---|---|---|
| `bg.app` | 全局背景 | `#03070C` |
| `bg.surface` | 卡片/浮层背景 | `#0B1118` |
| `bg.surfaceElevated` | 高层级面板 | `#111823` |
| `border.subtle` | 细边框 | `rgba(255,255,255,0.08)` |
| `text.primary` | 主文字 | `#F5F7FA` |
| `text.secondary` | 次文字 | `#B8C0CC` |
| `text.tertiary` | 弱文字 | `#6F7A89` |
| `accent.blue` | 品牌蓝/选中态 | `#5D74FF` |
| `accent.violet` | 收藏/人格标识 | `#7C63FF` |
| `state.success` | 已缓存/可播放 | `#4ADE80` |
| `state.warning` | 网络延迟/TTS 等待 | `#FBBF24` |
| `state.danger` | 播放失败 | `#FF5C7A` |

## 渐层与遮罩
- Today 大卡片图片底部必须叠加黑色渐层，保证标题和音频控件可读。
- 图片顶部可加轻微暗角，突出 AI SPOTs 标识与音频图标。
- 渐层建议：
  - 顶部：`linear-gradient(180deg, rgba(3,7,12,0.52), rgba(3,7,12,0))`
  - 底部：`linear-gradient(0deg, rgba(3,7,12,0.96), rgba(3,7,12,0.12))`

## 字体
| 场景 | 中文 | 英文/数字 | 字号/行高 | 字重 |
|---|---|---|---|---|
| 页面大标题 | PingFang SC | SF Pro Display | 34/44 | Semibold |
| 卡片标题 | PingFang SC | SF Pro Display | 22/28 | Semibold |
| 分区标题 | PingFang SC | SF Pro Display | 18/26 | Semibold |
| 正文 | PingFang SC | SF Pro Text | 16/24 | Regular |
| 辅助文字 | PingFang SC | SF Pro Text | 13/18 | Regular |
| 标签/时间 | PingFang SC | SF Pro Text | 11/14 | Medium |

## 间距
- 页面左右边距：16px
- 大卡片内边距：20px
- 小卡片列表间距：14px
- 控件组间距：8px
- 区块垂直间距：24px
- 底部 Tab 高度：64px + safe area

## 圆角
- Today 大卡片：16px
- 小卡片/列表封面：12px
- 浮层/播放器：16px
- 按钮：999px 或 12px，按功能决定
- 输入框：14px

## 图标
图标风格为线性、轻量、圆角端点。

必备图标：
- 播放
- 暂停
- 声波/播放中
- 收藏
- 已收藏
- 分享
- 更多
- 搜索
- 日历
- 返回
- 外链
- YouTube
- X/Twitter
- Today Tab
- Archive Tab
- 加载/缓存
- 错误提示

## 动效原则
- 页面切换：150-220ms
- 卡片上下切换：跟手滑动，松手后 260ms 内完成吸附
- 播放按钮：点击后 120ms 反馈
- 声波动画：播放中循环，暂停后停在当前帧或变为静态低透明
- 收藏：轻微缩放 + 颜色点亮，控制在 180ms 内

