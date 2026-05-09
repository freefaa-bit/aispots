# AI SPOTs - AI-Friendly PRD

## 1. Product Vision
- Audio-first AI 卡片流，每日 Feed ≤1小时
- TikTok 式上下滑动，每屏一张大卡片
- 多人格主播 MiniMax TTS
- 历史 Archive 30 天
- Detail Page 可查看长摘要 + 原文 + YouTube / X 链接
- 完全匿名，无登录
- PWA，支持后台播放、锁屏、蓝牙

## 2. UX Principles
- 一屏一卡片，Today 页面禁止滚动
- Archive 页面允许上下滚动，按日期分组
- 黑色极简风，科技感、未来感
- 自动播放下一条 Topic
- 点击卡片进入 Detail Page
- 多人格音色根据 Topic 自动匹配

## 3. Core User Flow
打开 AI SPOTs PWA
  ├─ Today Tab
  │    ├─ 一屏一卡片
  │    ├─ 上下滑切换 Topic
  │    ├─ 自动播放下一条
  │    └─ 点击进入 Detail Page
  └─ Archive Tab
       ├─ 按日期分组
       ├─ 小卡片列表
       └─ 可上下滚动查看历史

## 4. Information Architecture
- Today Feed：每日 AI 精选 Topic
- Archive Feed：历史 Topic，保留 30 天
- Topic Detail Page：长摘要 + 原始来源 + 音频 + 图片 + 视频链接 + X/Twitter 链接

## 5. UI / Interaction Design
| 页面 | 核心元素 | 状态/交互 |
|---|---|---|
| Today | 一屏一大卡片 | 上下滑切换、自动播放下一条、播放/暂停、锁屏后台提示 |
| Archive | 小卡片列表 | 按日期分组、上下滚动、点击播放音频 |
| Detail Page | 标题、图片、长摘要、音频、原文链接 | 可播放音频、外链跳转 YouTube / X |
| 全局 | Tab 切换 | Today / Archive，黑色极简风 |
| 音频状态 | 播放中 / 暂停 / 缓存 / 网络延迟 / TTS 生成中 | 显示进度条、动画标识 |
| 人格音色 | 多人格主播 | 自动匹配 Topic |

## 6. Audio System
- 播放器：HTML5 Audio + Media Session API
- 支持后台播放、锁屏、蓝牙、车载播放
- 每条 Topic 30~60 秒短播报，可选长播报（Detail Page）
- TTS：MiniMax，多个音色人格
- 播报风格根据 Topic 自动匹配

## 7. AI Pipeline
信息抓取：RSS / Bilibili / GitHub Trending / arXiv / 国内 AI Blog
AI 自动筛选：DeepSeek 默认, 可切 KeyMe / MiniMax
  - 去重 / 排序 / 重要性评估
摘要生成：短播报稿 30~60 秒, 长摘要用于 Detail Page
TTS：MiniMax 多人格音色生成音频
输出：Feed JSON, 音频 MP3, 图片 URL
存储：数据库存储 Feed / Topic, 音频 + 图片 COS/OSS

## 8. Technical Architecture (China-friendly)
- 前端：Next.js + Tailwind + PWA
- 后端：腾讯云 SCF / 阿里云函数计算（定时 Cron Job）
- 数据库：TDSQL / PolarDB
- 存储：COS / OSS
- CDN：腾讯云 / 阿里 CDN
- AI 模型：DeepSeek / KeyMe / MiniMax
- TTS：MiniMax
- 信息抓取：RSS / Bilibili RSS / GitHub / arXiv / 国内 AI Blog

## 9. Database Schema
**daily_feeds**
| 字段 | 类型 | 描述 |
|---|---|---|
| id | UUID | 主键 |
| date | DATE | Feed 日期 |
| title | TEXT | AI 自动生成标题 |
| created_at | TIMESTAMP | 创建时间 |

**topics**
| 字段 | 类型 | 描述 |
|---|---|---|
| id | UUID | 主键 |
| feed_id | UUID | 所属 Feed |
| index | INT | 顺序 |
| short_summary | TEXT | 播报短摘要 |
| long_summary | TEXT | Detail Page 长摘要 |
| audio_url | TEXT | TTS 音频 |
| image_url | TEXT | 封面图片 |
| personality | TEXT | MiniMax 人格音色 |
| source_url | TEXT | 原始来源 |
| created_at | TIMESTAMP | 创建时间 |

## 10. Cron Workflow
- 每天 6:00 触发 SCF / 函数计算
- 步骤：抓取信息源 → AI 自动筛选 Topic → 生成短摘要 & 长摘要 → MiniMax TTS 生成音频 → 上传音频 & 图片 → 写入数据库

## 11. MVP Scope
- Today 页面：大卡片，自动播放，连续上下滑动
- Archive 页面：小卡片，按日期分组，可上下滚动
- Detail Page：长摘要 + 原文链接 + 视频链接 + 音频播放
- 历史 Archive 30 天
- 多人格 MiniMax TTS
- 全黑极简风
- PWA 支持后台播放、锁屏、蓝牙
- 完全匿名，无登录

## 12. Codex / AI 开发提示
请根据 AI SPOTs PRD 开发 PWA:
- 前端: Next.js + Tailwind + PWA
- 页面: Today / Archive / Detail Page
- Today: 一屏大卡片, 上下滑, 自动播放下一条
- Archive: 小卡片列表, 按日期分组, 可滚动播放
- Detail Page: 长摘要, 原文链接, 视频链接, 音频可回放
- TTS: MiniMax 多人格
- AI: DeepSeek 自动筛选 Topic
- 音频+图片存储: COS / OSS
- 后台播放支持, 黑色极简风
- 历史 Archive: 30 天
- 每日定时任务: SCF / 阿里云函数, 6:00 触发
