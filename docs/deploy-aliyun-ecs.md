# AI SPOTs 阿里云 ECS 部署说明

## 当前部署形态
这是 MVP 友好的服务器部署方式：
- Next.js standalone 应用
- 本地 JSON 存储 Feed：`data/feed.json`
- 本地音频缓存：`public/audio`
- DeepSeek 从 `.env.local` 或 OpenClaw 配置读取
- 火山 TTS 从 `.env.local` 读取；参数不完整时自动使用本地可播放占位音频

## 服务器要求
- Node.js 20+
- npm
- pm2（推荐）
- nginx（推荐）

## 环境变量
复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

最少配置：

```bash
VOLCANO_TTS_ACCESS_TOKEN=你的火山TTS密钥
VOLCANO_TTS_APP_ID=你的火山应用ID
VOLCANO_TTS_CLUSTER=volcano_tts
VOLCANO_TTS_VOICE_TYPE=zh_female_wanwanxiaohe_moon_bigtts

DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_API_KEY=你的DeepSeek Key
DEEPSEEK_MODEL=deepseek-v4-pro
```

本机开发时可以不填 DeepSeek Key，应用会尝试读取 `~/.openclaw/openclaw.json`。

## 本地验证
```bash
npm install
npm run build
npm run dev
```

打开：

```text
http://localhost:3000
```

如果 3000 被占用，Next.js 会自动使用 3001。

## 生成每日 Feed
服务运行后：

```bash
curl -X POST http://localhost:3000/api/generate
```

或：

```bash
AI_SPOTS_BASE_URL=http://localhost:3000 npm run generate
```

## 生产运行
```bash
npm install
npm run build
npm start
```

PM2 示例：

```bash
pm2 start npm --name ai-spots -- start
pm2 save
```

## Nginx 反向代理
```nginx
server {
  listen 80;
  server_name your-domain.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

## 后续升级
- 把 `data/feed.json` 换成 SQLite / PolarDB
- 把 `public/audio` 换成 OSS
- 把 `/api/generate` 放入阿里云定时任务或服务器 cron
- 增加 RSS/Bilibili/GitHub/arXiv 的真实抓取器
