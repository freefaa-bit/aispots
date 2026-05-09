import { readFileSync, existsSync } from "fs";
import path from "path";
import os from "os";

type OpenClawProvider = {
  baseUrl?: string;
  apiKey?: string;
  models?: Array<{ id?: string } | string>;
};

function findProvider(obj: unknown): OpenClawProvider | undefined {
  if (!obj || typeof obj !== "object") return undefined;
  const record = obj as Record<string, unknown>;
  const direct = record.models as Record<string, unknown> | undefined;
  const provider =
    (direct?.providers as Record<string, OpenClawProvider> | undefined)?.deepseek ||
    (direct?.deepseek as OpenClawProvider | undefined) ||
    (record.providers as Record<string, OpenClawProvider> | undefined)?.deepseek;
  if (provider?.apiKey) return provider;
  for (const value of Object.values(record)) {
    const found = findProvider(value);
    if (found?.apiKey) return found;
  }
  return undefined;
}

export function getDeepSeekConfig() {
  if (process.env.DEEPSEEK_API_KEY) {
    return {
      baseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
      apiKey: process.env.DEEPSEEK_API_KEY,
      model: process.env.DEEPSEEK_MODEL || "deepseek-v4-pro"
    };
  }

  const candidates = [
    path.join(os.homedir(), ".openclaw", "openclaw.json"),
    path.join(os.homedir(), ".openclaw", "openclaw-main.json"),
    path.join(os.homedir(), ".openclaw", "openclaw.json.last-good")
  ];

  for (const file of candidates) {
    if (!existsSync(file)) continue;
    try {
      const provider = findProvider(JSON.parse(readFileSync(file, "utf8")));
      if (!provider?.apiKey) continue;
      const model =
        process.env.DEEPSEEK_MODEL ||
        provider.models?.map((item) => (typeof item === "string" ? item : item.id)).find((id) => id?.includes("v4")) ||
        provider.models?.map((item) => (typeof item === "string" ? item : item.id)).find(Boolean) ||
        "deepseek-chat";
      return {
        baseUrl: provider.baseUrl || "https://api.deepseek.com",
        apiKey: provider.apiKey,
        model
      };
    } catch {
      // Ignore unreadable OpenClaw backups.
    }
  }

  return null;
}
