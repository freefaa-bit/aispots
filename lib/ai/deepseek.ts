import { getDeepSeekConfig } from "./openclaw";
import type { SourceItem } from "../types";

export type AiTopicDraft = {
  titleZh: string;
  titleEn: string;
  shortZh: string;
  shortEn: string;
  longZh: string;
  longEn: string;
  broadcastZh: string;
  broadcastEn: string;
  personalityZh: string;
  personalityEn: string;
};

export function fallbackDrafts(sources: SourceItem[]): AiTopicDraft[] {
  return sources.slice(0, 5).map((source) => ({
    titleZh: zhTitle(source),
    titleEn: source.title.replace(/\b\w/g, (m) => m.toUpperCase()),
    shortZh: `${source.summary} 这条动态值得关注，因为它会影响未来几周 AI 产品和团队工作流的方向。`,
    shortEn: `${source.summary} This matters because it can shape AI products and team workflows over the next few weeks.`,
    longZh: `${source.summary} 从产品角度看，这不是孤立新闻，而是 AI 工具链继续成熟的信号。团队可以关注它对研发、内容、运营和企业部署的实际影响。`,
    longEn: `${source.summary} From a product perspective, this is not an isolated update. It signals a maturing AI toolchain, with practical impact across engineering, content, operations, and enterprise deployment.`,
    broadcastZh: `${zhTitle(source)}。${source.summary} 这条动态说明 AI 产品正在从概念走向真实流程，值得今天重点关注。`,
    broadcastEn: `${source.title}. ${source.summary} The signal is that AI products are moving from concepts into real workflows.`,
    personalityZh: personality(source.category, "zh"),
    personalityEn: personality(source.category, "en")
  }));
}

export async function generateDraftsWithDeepSeek(sources: SourceItem[]) {
  const config = getDeepSeekConfig();
  if (!config) return fallbackDrafts(sources);

  const prompt = `You are generating an audio-first AI news feed called AI SPOTs.
Return strict JSON array with 5 items. Each item must include:
titleZh,titleEn,shortZh,shortEn,longZh,longEn,broadcastZh,broadcastEn,personalityZh,personalityEn.
Chinese should be concise and natural. English should be concise. broadcastZh should be 30-60 seconds spoken script.
Sources:
${JSON.stringify(sources, null, 2)}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`${config.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: "Return JSON only. No markdown." },
          { role: "user", content: prompt }
        ],
        temperature: 0.4
      })
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`DeepSeek ${response.status}`);
    const json = await response.json();
    const text = json.choices?.[0]?.message?.content || "[]";
    const parsed = JSON.parse(text.replace(/^```json\s*|\s*```$/g, ""));
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("Empty AI draft");
    return parsed as AiTopicDraft[];
  } catch (error) {
    console.warn("DeepSeek generation failed, using fallback:", error);
    return fallbackDrafts(sources);
  }
}

function zhTitle(source: SourceItem) {
  const map: Record<string, string> = {
    agents: "AI Agent 正在重塑工作",
    "open-source": "开源模型走向主流",
    research: "医疗 AI 工作流取得新进展",
    china: "国内 AI 工具更新加速",
    business: "算力供给继续影响 AI 节奏"
  };
  return map[source.category] || source.title;
}

function personality(category: string, lang: "zh" | "en") {
  const zh: Record<string, string> = {
    agents: "Echo · 冷静科技播报",
    "open-source": "Chino · 开源观察",
    research: "Nova · 研究分析",
    china: "Lin · 中文速报",
    business: "Mira · 商业观察"
  };
  const en: Record<string, string> = {
    agents: "Echo · Tech Brief",
    "open-source": "Chino · Open Watch",
    research: "Nova · Research",
    china: "Lin · China Brief",
    business: "Mira · Market Watch"
  };
  return (lang === "zh" ? zh : en)[category] || (lang === "zh" ? "Echo · AI 速报" : "Echo · AI Brief");
}
