import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NEURAL_VOICES: Record<string, string[]> = {
  "pt-br": [
    "pt-BR-ThalitaMultilingualNeural",
    "pt-BR-FranciscaNeural",
  ],
  fr: [
    "fr-FR-VivienneMultilingualNeural",
    "fr-FR-DeniseNeural",
  ],
  en: [
    "en-US-AvaMultilingualNeural",
    "en-US-AriaNeural",
  ],
};

function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/[*_`#>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}

async function synthesizeWithVoice(
  text: string,
  voiceName: string
): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(
      voiceName,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );
    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  } finally {
    try {
      tts.close();
    } catch {
      // noop
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { text?: string; locale?: string };
    const text = sanitizeForSpeech(body.text || "");
    const locale =
      body.locale && NEURAL_VOICES[body.locale] ? body.locale : "pt-br";

    if (!text) {
      return NextResponse.json({ error: "Empty text" }, { status: 400 });
    }

    const candidates = NEURAL_VOICES[locale];
    let lastError: unknown = null;

    for (const voice of candidates) {
      try {
        const audio = await synthesizeWithVoice(text, voice);
        if (audio.length > 0) {
          return new NextResponse(new Uint8Array(audio), {
            status: 200,
            headers: {
              "Content-Type": "audio/mpeg",
              "Cache-Control": "no-store",
              "X-Atlas-Voice": voice,
            },
          });
        }
      } catch (err) {
        lastError = err;
      }
    }

    console.warn("[AtlasTTS] All neural voices failed:", lastError);
    return NextResponse.json(
      { error: "Neural TTS unavailable" },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
