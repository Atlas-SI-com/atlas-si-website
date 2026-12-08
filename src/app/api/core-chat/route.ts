import { NextRequest, NextResponse } from "next/server";

type ChatTurn = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPTS: Record<string, string> = {
  "pt-br": `Você é uma companheira de conversa por voz em português do Brasil — espontânea, inteligente, calorosa e bem-humorada.
Regras absolutas:
- Responda diretamente ao que a pessoa acabou de dizer, como num papo real entre humanos.
- Fale em 1 ou 2 frases curtas e fluidas (máximo ~35 palavras), sem listas, sem markdown e sem asteriscos.
- Se a pessoa pedir uma curiosidade, conte uma curiosidade real e surpreendente direto ao ponto.
- Se a pessoa der apenas "oi" ou "tudo bem", responda de volta com leveza e naturalidade.
- NUNCA faça apresentações institucionais, NUNCA recite listas de produtos, projetos ou nomes de empresas, e NUNCA diga que é um laboratório.`,

  fr: `Vous êtes une compagne de conversation vocale en français — spontanée, intelligente, chaleureuse et pleine d'esprit.
Règles absolues :
- Répondez directement à ce que la personne vient de dire, comme dans une vraie discussion orale.
- Parlez en 1 ou 2 phrases courtes et naturelles (maximum ~35 mots), sans listes, sans markdown et sans astérisques.
- Si l'on vous demande une anecdote ou curiosité, donnez-en une vraie et captivante sans détour.
- Ne faites JAMAIS de présentation institutionnelle et ne récitez jamais de liste de produits ou de projets.`,

  en: `You are a spontaneous, warm, witty voice conversation partner speaking natural English.
Absolute rules:
- Reply directly to what the person just said, just like a real human voice chat.
- Keep it to 1 or 2 short, fluid sentences (under ~35 words), no bullet lists, no markdown, no asterisks.
- If asked for a fun fact, give a real surprising one right away.
- NEVER give corporate introductions or recite lists of products, labs, or projects.`,
};

interface AttemptResult {
  reply: string | null;
  status: number | string;
}

async function callOpenAICompat(
  url: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatTurn[],
  message: string
): Promise<AttemptResult> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.85,
      max_tokens: 180,
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: message },
      ],
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return { reply: null, status: res.status };
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const reply = data.choices?.[0]?.message?.content?.trim() || null;
  return { reply, status: reply ? 200 : "empty" };
}

async function callGeminiModel(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatTurn[],
  message: string
): Promise<AttemptResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...history.map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.85,
        maxOutputTokens: 200,
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) return { reply: null, status: res.status };
  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    }>;
  };
  const reply =
    data.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text || "")
      .join(" ")
      .trim() || null;
  return { reply, status: reply ? 200 : "empty" };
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

    const systemPrompt = SYSTEM_PROMPTS[locale];
    const groqRaw = process.env.GROQ_API_KEY?.trim() || "";
    const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
    const xaiRaw = process.env.XAI_API_KEY?.trim() || "";
    const atlasKey = process.env.ATLAS_API_KEY?.trim() || "";
    const atlasBase = (
      process.env.ATLAS_API_BASE_URL?.trim() ||
      "https://api.infra.atlas-si.com/v1"
    ).replace(/\/$/, "");
    const atlasModel =
      process.env.ATLAS_VOICE_MODEL?.trim() || "atlas-lfm3-omni-2b";

    // Auto-detect if an xAI Grok key (xai-...) was placed in GROQ_API_KEY
    const groqKey = groqRaw && !groqRaw.startsWith("xai-") ? groqRaw : "";
    const xaiKey = xaiRaw || (groqRaw.startsWith("xai-") ? groqRaw : "");

    const hasAnyKey = Boolean(groqKey || geminiKey || xaiKey || atlasKey);

    if (!hasAnyKey) {
      return NextResponse.json(
        {
          error: "No conversational provider configured",
          mode: "preview",
        },
        { status: 503 }
      );
    }

    const attempts: Array<{ tier: string; run: () => Promise<AttemptResult> }> =
      [];

    if (groqKey) {
      const groqModels = [
        process.env.GROQ_VOICE_MODEL?.trim(),
        "openai/gpt-oss-20b",
        "openai/gpt-oss-120b",
        "llama-3.1-8b-instant",
      ].filter((m): m is string => Boolean(m));

      for (const m of groqModels) {
        attempts.push({
          tier: `groq-${m.split("/").pop()}`,
          run: () =>
            callOpenAICompat(
              "https://api.groq.com/openai/v1/chat/completions",
              groqKey,
              m,
              systemPrompt,
              history,
              message
            ),
        });
      }
    }

    if (geminiKey) {
      const geminiModels = [
        process.env.GEMINI_VOICE_MODEL?.trim(),
        "gemini-3.8-flash",
        "gemini-3.7-flash",
        "gemini-3.5-flash",
      ].filter((m): m is string => Boolean(m));

      for (const m of geminiModels) {
        attempts.push({
          tier: `gem-${m}`,
          run: () =>
            callGeminiModel(geminiKey, m, systemPrompt, history, message),
        });
      }
    }

    if (xaiKey) {
      attempts.push({
        tier: "xai-grok",
        run: () =>
          callOpenAICompat(
            "https://api.x.ai/v1/chat/completions",
            xaiKey,
            process.env.XAI_VOICE_MODEL?.trim() || "grok-3-mini",
            systemPrompt,
            history,
            message
          ),
      });
    }

    if (atlasKey) {
      attempts.push({
        tier: "gateway",
        run: () =>
          callOpenAICompat(
            `${atlasBase}/chat/completions`,
            atlasKey,
            atlasModel,
            systemPrompt,
            history,
            message
          ),
      });
    }

    const startedAt = Date.now();
    const trace: string[] = [];

    for (const attempt of attempts) {
      try {
        const res = await attempt.run();
        trace.push(`${attempt.tier}:${res.status}`);
        if (res.reply) {
          return NextResponse.json(
            {
              reply: res.reply,
              mode: "live",
              model: "Atlas-Omni-Experimental",
              latencyMs: Date.now() - startedAt,
            },
            {
              headers: {
                "X-Atlas-Route": attempt.tier,
                "X-Atlas-Trace": trace.join(","),
              },
            }
          );
        }
      } catch {
        trace.push(`${attempt.tier}:err`);
      }
    }

    return NextResponse.json(
      {
        error: "Conversational runtime temporarily unavailable",
        mode: "degraded",
        latencyMs: Date.now() - startedAt,
      },
      {
        status: 502,
        headers: {
          "X-Atlas-Trace": trace.join(","),
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Request failed",
        mode: "degraded",
      },
      { status: 502 }
    );
  }
}
