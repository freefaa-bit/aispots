import { NextResponse } from "next/server";
import { synthesizeSpeech } from "../../../lib/tts/volcano";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json();
  const result = await synthesizeSpeech({
    id: body.id || `tts-${Date.now()}`,
    text: body.text || "AI SPOTs",
    voice: body.voice,
    seconds: body.seconds
  });
  return NextResponse.json(result);
}
