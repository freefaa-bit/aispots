import { promises as fs } from "fs";
import path from "path";

export async function writeFallbackWav(filePath: string, seconds: number) {
  const sampleRate = 16000;
  const duration = Math.max(2, Math.min(seconds, 12));
  const samples = sampleRate * duration;
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples; i++) {
    const tone = Math.sin((2 * Math.PI * 440 * i) / sampleRate);
    const envelope = Math.sin(Math.PI * i / samples);
    buffer.writeInt16LE(Math.floor(tone * envelope * 1800), 44 + i * 2);
  }

  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
}
