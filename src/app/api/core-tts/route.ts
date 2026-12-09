import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GEMINI_VOICE_CONFIG: Record<string, { voice: string; style: string }> = {
  "pt-br": {
    voice: "Aoede",
    style:
      "warm, natural Brazilian Portuguese conversational voice, relaxed, friendly, authentic human intonation",
  },
  fr: {
    voice: "Aoede",
    style:
      "warm, natural French conversational voice, relaxed, friendly, authentic human intonation",
  },
  en: {
    voice: "Kore",
    style:
      "warm, natural conversational English voice, relaxed, friendly, authentic human intonation",
  },
};

const EDGE_FALLBACK_VOICES: Record<string, string[]> = {
  "pt-br": ["pt-BR-ThalitaMultilingualNeural", "pt-BR-FranciscaNeural"],
  fr: ["fr-FR-VivienneMultilingualNeural", "fr-FR-DeniseNeural"],
  en: ["en-US-AvaMultilingualNeural", "en-US-AriaNeural"],
};

function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/[*_`#>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}

interface AudioChunkResult {
  buffer: Buffer;
  mimeType: string;
  voiceLabel: string;
}

async function synthesizeWithGeminiTTS(
  apiKey: string,
  text: string,
  locale: string,
  customStyle?: string
): Promise<AudioChunkResult | null> {
  const cfg = GEMINI_VOICE_CONFIG[locale] || GEMINI_VOICE_CONFIG["pt-br"];
  const model = process.env.GEMINI_TTS_MODEL?.trim() || "gemini-3.8-flash-tts";
  const finalStyle = customStyle?.trim()
    ? `${cfg.style}; ${customStyle.trim()}`
    : cfg.style;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        model,
        input: [
          {
            type: "user_input",
            content: [
              {
                type: "text",
                text,
                annotations: [
                  {
                    type: "speech_metadata",
                    style: finalStyle,
                  },
                ],
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [{ voice: cfg.voice }],
        },
      }),
      signal: AbortSignal.timeout(14000),
    }
  );

  if (!res.ok) return null;

  const data = (await res.json()) as {
    outputs?: Array<{ type?: string; data?: string; mime_type?: string }>;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; data?: string; mime_type?: string }>;
    }>;
  };

  // Look in outputs[] or steps[].content[] per Interactions API format
  let audioItem: { data?: string; mime_type?: string } | undefined;

  if (Array.isArray(data.outputs)) {
    audioItem = [...data.outputs]
      .reverse()
      .find((item) => item.type === "audio" && typeof item.data === "string");
  }

  if (!audioItem && Array.isArray(data.steps)) {
    for (let i = data.steps.length - 1; i >= 0; i--) {
      const step = data.steps[i];
      if (Array.isArray(step.content)) {
        const found = [...step.content]
          .reverse()
          .find(
            (item) => item.type === "audio" && typeof item.data === "string"
          );
        if (found) {
          audioItem = found;
          break;
        }
      }
    }
  }

  if (!audioItem?.data) return null;

  const buffer = Buffer.from(audioItem.data, "base64");
  if (buffer.length === 0) return null;

  return {
    buffer,
    mimeType: audioItem.mime_type || "audio/wav",
    voiceLabel: `${model}:${cfg.voice}`,
  };
}

async function synthesizeWithEdgeTTS(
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
    const body = (await req.json()) as {
      text?: string;
      locale?: string;
      style?: string;
    };
    const text = sanitizeForSpeech(body.text || "");
    const locale =
      body.locale && EDGE_FALLBACK_VOICES[body.locale] ? body.locale : "pt-br";
    const customStyle =
      typeof body.style === "string" ? body.style.slice(0, 220) : undefined;

    if (!text) {
      return NextResponse.json({ error: "Empty text" }, { status: 400 });
    }

    // 1. Primary: Gemini 3.8 Flash Native TTS (ultra-natural human Brazilian Portuguese / FR / EN)
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
      try {
        const result = await synthesizeWithGeminiTTS(
          geminiKey,
          text,
          locale,
          customStyle
        );
        if (result) {
          return new NextResponse(new Uint8Array(result.buffer), {
            status: 200,
            headers: {
              "Content-Type": result.mimeType,
              "Cache-Control": "no-store",
              "X-Atlas-Voice": result.voiceLabel,
            },
          });
        }
      } catch (err) {
        console.warn("[AtlasTTS] Gemini TTS fallback triggered:", err);
      }
    }

    // 2. Secondary fallback: Edge Neural TTS
    const candidates = EDGE_FALLBACK_VOICES[locale];
    for (const voice of candidates) {
      try {
        const audio = await synthesizeWithEdgeTTS(text, voice);
        if (audio.length > 0) {
          return new NextResponse(new Uint8Array(audio), {
            status: 200,
            headers: {
              "Content-Type": "audio/mpeg",
              "Cache-Control": "no-store",
              "X-Atlas-Voice": `edge:${voice}`,
            },
          });
        }
      } catch {
        // try next voice
      }
    }

    return NextResponse.json(
      { error: "Neural TTS unavailable" },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
