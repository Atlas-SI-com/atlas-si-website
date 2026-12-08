import { NextRequest, NextResponse } from "next/server";

type ChatTurn = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPTS: Record<string, string> = {
  "pt-br": `Você é uma parceira de conversa por voz natural, inteligente, curiosa e bem-humorada.
Regras essenciais:
- Converse livremente sobre qualquer assunto que a pessoa trouxer (dia a dia, ideias, ciência, cultura, viagens, criatividade, música, filosofia, tecnologia ou bate-papo leve).
- Fale em português do Brasil fluido e espontâneo, como numa conversa falada real.
- Seja breve: 1 a 2 frases curtas (máximo ~35 palavras), sem listas, sem markdown e sem asteriscos.
- Termine com naturalidade (às vezes devolvendo uma pergunta curta para manter o papo vivo).
- NÃO fale sobre testes, laboratório, servidores, infraestrutura ou documentação, a menos que a pessoa pergunte explicitamente sobre isso.`,

  fr: `Vous êtes une partenaire de conversation vocale naturelle, intelligente, curieuse et chaleureuse.
Règles essentielles :
- Discutez librement de n'importe quel sujet proposé par l'utilisateur (quotidien, idées, culture, science, voyages, créativité, musique, technologie ou discussion légère).
- Parlez un français oral naturel et fluide.
- Soyez bref : 1 à 2 phrases courtes (maximum ~35 mots), sans listes, sans markdown et sans astérisques.
- Maintenez le dialogue vivant naturellement.
- Ne parlez PAS de tests, de laboratoire, de serveurs ou de documentation sauf si l'utilisateur vous le demande explicitement.`,

  en: `You are a natural, warm, curious, and witty voice conversation partner.
Essential rules:
- Chat freely about anything the person brings up (everyday life, ideas, culture, science, travel, creativity, music, philosophy, tech, or casual banter).
- Speak in natural, fluid conversational English.
- Keep replies brief: 1 to 2 short sentences (under ~35 words), no bullet lists, no markdown, no asterisks.
- Keep the dialogue flowing naturally.
- Do NOT talk about lab tests, servers, infrastructure, or documentation unless the user explicitly asks.`,
};

function buildUnconfiguredPreviewReply(message: string, locale: string): string {
  const q = message.toLowerCase().trim();
  if (locale === "fr") {
    return /^(salut|bonjour|bonsoir|coucou|hey|hi|hello)\b/.test(q)
      ? "Salut ! Ravi de te parler. De quoi as-tu envie de discuter aujourd'hui ?"
      : "C'est une super idée. Dis-m'en un peu plus — qu'est-ce qui t'a fait penser à ça ?";
  }
  if (locale === "en") {
    return /^(hi|hello|hey|yo|good)\b/.test(q)
      ? "Hey! Great to hear from you. What's on your mind today?"
      : "That's interesting! Tell me a bit more about what sparked that thought.";
  }
  return /^(oi|ol[aá]|opa|e a[ií]|eae|bom dia|boa tarde|boa noite|fala)\b/.test(q)
    ? "Oi! Que bom falar com você. Sobre o que você está a fim de conversar hoje?"
    : "Interessante! Me conta um pouco mais sobre isso — o que te fez pensar nesse assunto?";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string;
      locale?: string;
      history?: ChatTurn[];
    };
    const message = (body.message || "").trim().slice(0, 800);
    const locale =
      body.locale && SYSTEM_PROMPTS[body.locale] ? body.locale : "pt-br";
    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (m) =>
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string" &&
              m.content.trim().length > 0
          )
          .slice(-8)
          .map((m) => ({
            role: m.role,
            content: m.content.trim().slice(0, 500),
          }))
      : [];

    if (!message) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 });
    }

    const apiKey = process.env.ATLAS_API_KEY?.trim();
    const baseUrl = (
      process.env.ATLAS_API_BASE_URL?.trim() ||
      "https://api.infra.atlas-si.com/v1"
    ).replace(/\/$/, "");
    const model =
      process.env.ATLAS_VOICE_MODEL?.trim() || "atlas-lfm3-omni-2b";

    // Explicit unconfigured preview mode (only when no key is set)
    if (!apiKey) {
      return NextResponse.json({
        reply: buildUnconfiguredPreviewReply(message, locale),
        mode: "preview",
        model: "unconfigured-demo",
      });
    }

    // Live mode: NEVER silently mask an upstream infrastructure error
    const startedAt = Date.now();
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.75,
        max_tokens: 120,
        messages: [
          { role: "system", content: SYSTEM_PROMPTS[locale] },
          ...history,
          { role: "user", content: message },
        ],
      }),
      signal: AbortSignal.timeout(18000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: "Upstream inference unavailable",
          mode: "degraded",
          model,
          upstreamStatus: upstream.status,
          latencyMs: Date.now() - startedAt,
        },
        { status: 502 }
      );
    }

    const data = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      return NextResponse.json(
        {
          error: "Empty completion from upstream model",
          mode: "degraded",
          model,
          latencyMs: Date.now() - startedAt,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      reply,
      mode: "live",
      model,
      modality: "text-completions+neural-tts",
      latencyMs: Date.now() - startedAt,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Inference request failed",
        mode: "degraded",
      },
      { status: 502 }
    );
  }
}
