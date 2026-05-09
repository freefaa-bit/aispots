import { promises as fs } from "fs";
import path from "path";
import { writeFallbackWav } from "./wav";

type TtsInput = {
  id: string;
  text: string;
  voice?: string;
  seconds?: number;
};

export async function synthesizeSpeech(input: TtsInput) {
  const audioDir = path.join(process.cwd(), "public", "audio");
  const wavPath = path.join(audioDir, `${input.id}.wav`);
  const url = `/audio/${input.id}.wav`;
  await fs.mkdir(audioDir, { recursive: true });

  const token = process.env.VOLCANO_TTS_ACCESS_TOKEN;
  const appId = process.env.VOLCANO_TTS_APP_ID;
  const cluster = process.env.VOLCANO_TTS_CLUSTER || "volcano_tts";
  const voiceType = input.voice || process.env.VOLCANO_TTS_VOICE_TYPE || "zh_female_wanwanxiaohe_moon_bigtts";

  if (token && appId) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const response = await fetch("https://openspeech.bytedance.com/api/v1/tts", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer;${token}`
        },
        body: JSON.stringify({
          app: { appid: appId, token, cluster },
          user: { uid: "ai-spots-local" },
          audio: {
            voice_type: voiceType,
            encoding: "wav",
            speed_ratio: 1,
            volume_ratio: 1,
            pitch_ratio: 1
          },
          request: {
            reqid: input.id,
            text: input.text,
            operation: "query"
          }
        })
      });
      clearTimeout(timeout);
      if (!response.ok) throw new Error(`Volcengine TTS ${response.status}`);
      const json = await response.json();
      const data = json.data || json.audio || json.result?.audio;
      if (!data) throw new Error("Volcengine TTS response has no audio data");
      await fs.writeFile(wavPath, Buffer.from(data, "base64"));
      return { url, provider: "volcengine" as const };
    } catch (error) {
      console.warn("Volcengine TTS failed, using local fallback:", error);
    }
  }

  await writeFallbackWav(wavPath, input.seconds || 8);
  return { url, provider: "fallback" as const };
}
