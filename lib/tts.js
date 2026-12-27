// Gemini text-to-speech. Returns raw 16-bit PCM (24 kHz mono) as a Buffer,
// or null. Tries the current TTS model first and falls back to older names,
// since Google renames these preview models often.
const TTS_MODELS = ["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts", "gemini-2.5-flash-tts"];

export async function ttsPcm(text, { voice = "Kore", style = "" } = {}) {
  for (const model of TTS_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 70000);
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: style ? `${style}\n\n${text}` : text }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
          },
        }),
        signal: controller.signal,
      });
      if (res.status === 404 || res.status === 400) {
        console.error(`TTS model ${model} unavailable:`, res.status, (await res.text()).slice(0, 200));
        continue;
      }
      if (!res.ok) {
        console.error(`TTS ${model} error:`, res.status, (await res.text()).slice(0, 300));
        return null;
      }
      const data = await res.json();
      const b64 = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
      if (!b64) return null;
      return Buffer.from(b64, "base64");
    } catch (err) {
      console.error(`TTS ${model} failed:`, err.name);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

export function pcmToWav(pcm, sampleRate = 24000) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
