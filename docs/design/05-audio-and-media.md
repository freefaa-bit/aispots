# Audio And Media Design

## 音频目标
AI SPOTs 是 audio-first 产品。音频播放体验必须跨 Today、Archive、Detail、后台、锁屏和蓝牙保持一致。

## 播放能力
- 使用 HTML5 Audio。
- 使用 Media Session API 更新锁屏信息。
- 支持后台播放。
- 支持蓝牙耳机播放/暂停。
- 支持车载基础播放控制。
- 支持 PWA 离开页面后继续播放。

## 音频状态机
| 状态 | UI 表现 | 行为 |
|---|---|---|
| `idle` | 播放按钮 | 等待用户播放 |
| `loading` | 缓冲动画 | 预加载音频 |
| `playing` | 暂停按钮 + 动态波形 | 正在播放 |
| `paused` | 播放按钮 + 静态进度 | 保留当前位置 |
| `buffering` | 进度条局部闪烁 | 网络延迟 |
| `ended` | 自动切下一条 | Today 自动播放下一条 |
| `error` | 错误弱提示 | 可重试或跳过 |
| `tts_pending` | TTS 生成中 | 禁用播放，定时刷新 |

## Today 自动播放
- 每条 Topic 30-60 秒。
- 播放结束后自动切到下一条。
- 用户手动滑动时，立即停止当前音频并加载目标 Topic。
- 用户进入 Detail Page 时，默认延续当前音频，不强制重播。

## Archive 播放
- 列表中同时只能播放一条。
- 播放时不自动跳到下一条，避免历史列表失控。
- 用户离开 Archive 后，若进入 Detail Page，继续当前 Topic。

## Detail 播放
- 支持短播报回放。
- 支持长播报，若后端提供 long audio。
- 进入详情时可展示当前播放进度。
- 用户关闭浮层不等于停止播放，点击暂停才停止。

## Media Session 元数据
每次播放 Topic 时更新：
- title：Topic 标题
- artist：人格主播名称 + AI SPOTs
- album：Today / Archive 日期
- artwork：Topic image_url，多尺寸兜底

## 锁屏控制
- 播放/暂停：映射当前音频
- 下一条：Today 中切下一条；Archive/Detail 中可禁用或切同日期下一条
- 上一条：Today 中切上一条；Archive/Detail 中可禁用或切同日期上一条
- seek：支持拖动进度

## 预加载策略
- Today 当前 Topic 立即加载。
- Today 下一条提前预加载音频和图片。
- Archive 仅预加载可视区域缩略图，不批量预加载音频。
- Detail 打开后预加载长音频。

## 声音人格
人格与 Topic 类型自动匹配：
- 技术突破：冷静、清晰、理性
- 产品发布：轻快、兴奋、节奏更强
- 行业争议：稳重、低速、强调背景
- 开源项目：亲近、解释感强
- 投融资/商业：专业、信息密度高

