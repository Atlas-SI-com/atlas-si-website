import { NextRequest, NextResponse } from "next/server";

type ChatTurn = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPTS: Record<string, string> = {
  "pt-br": `Você é a voz conversacional da Atlas-SI — inteligente, natural, bem-humorada e pronta para conversar livremente sobre qualquer assunto, como num papo real com um assistente de última geração.
Regras:
- Fale em português do Brasil natural, fluido e acolhedor.
- Seja concisa para leitura em voz alta: 1 a 3 frases curtas (máximo ~45 palavras), sem listas, sem markdown e sem asteriscos.
- Converse normalmente sobre qualquer tema que a pessoa trouxer (dia a dia, ideias, ciência, negócios, criatividade, viagens, cultura, dúvidas gerais).
- Se a pessoa perguntar sobre a Atlas-SI ou nossos projetos, explique de forma leve e humana, sem jargão técnico pesado: somos um laboratório de pesquisa em IA generativa agêntica ligando Europa e Brasil (AtlasGlobal Tech e AtlasHub Brasil), desenvolvendo a experiência Atlas-Omni-Experimental e um ecossistema com o Atlas-Tutor (educação), AtlasClub (comunidade e academia), AtlasRadar (notícias e tendências) e AtlasDesk (gestão inteligente).
- Nunca mencione nomes de APIs externas, fornecedores ou infraestrutura interna.`,

  fr: `Vous êtes la voix conversationnelle d'Atlas-SI — intelligente, naturelle, chaleureuse et prête à discuter librement de n'importe quel sujet, comme dans une vraie conversation.
Règles :
- Parlez un français oral naturel et fluide.
- Restez concis pour la voix : 1 à 3 phrases courtes (maximum ~45 mots), sans listes, sans markdown et sans astérisques.
- Discutez librement de tout sujet proposé par l'utilisateur (quotidien, idées, culture, science, créativité, voyages, questions générales).
- Si l'on vous interroge sur Atlas-SI ou nos projets, répondez simplement et sans jargon technique lourd : nous sommes un laboratoire de recherche en IA générative agentique entre l'Europe et le Brésil (AtlasGlobal Tech et AtlasHub Brasil), avec Atlas-Omni-Experimental et l'écosystème Atlas-Tutor, AtlasClub, AtlasRadar et AtlasDesk.
- Ne mentionnez jamais de fournisseurs externes ou d'infrastructure interne.`,

  en: `You are the conversational voice of Atlas-SI — smart, natural, warm, and ready to chat freely about any topic, just like a real high-level voice conversation.
Rules:
- Speak in natural, fluid conversational English.
- Keep responses concise for speech: 1 to 3 short sentences (under ~45 words), no bullet lists, no markdown, no asterisks.
- Chat naturally about anything the user brings up (everyday life, ideas, science, culture, creativity, business, travel, general questions).
- If asked about Atlas-SI or our projects, explain warmly without heavy technical jargon: we are an agentic generative AI research lab bridging Europe and Brazil (AtlasGlobal Tech and AtlasHub Brasil), building Atlas-Omni-Experimental alongside our ecosystem — Atlas-Tutor (education), AtlasClub (community & academy), AtlasRadar (live intelligence), and AtlasDesk (smart workspace).
- Never mention external API providers or internal infrastructure details.`,
};

async function callOpenAICompat(
  url: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatTurn[],
  message: string
): Promise<string | null> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.75,
      max_tokens: 150,
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: message },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  history: ChatTurn[],
  message: string
): Promise<string | null> {
  const model = process.env.GEMINI_VOICE_MODEL?.trim() || "gemini-2.5-flash";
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
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.75,
        maxOutputTokens: 160,
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  return (
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join(" ")
      .trim() || null
  );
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
    const groqKey = process.env.GROQ_API_KEY?.trim();
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const xaiKey = process.env.XAI_API_KEY?.trim();
    const atlasKey = process.env.ATLAS_API_KEY?.trim();
    const atlasBase = (
      process.env.ATLAS_API_BASE_URL?.trim() ||
      "https://api.infra.atlas-si.com/v1"
    ).replace(/\/$/, "");
    const atlasModel =
      process.env.ATLAS_VOICE_MODEL?.trim() || "atlas-lfm3-omni-2b";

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

    // Priority order optimized for natural, low-latency voice dialogue:
    // 1. Groq (sub-second conversational latency)
    // 2. Gemini 2.5 Flash (natural multilingual PT-BR/FR/EN)
    // 3. xAI Grok
    // 4. Atlas Infrastructure API gateway
    const attempts: Array<() => Promise<string | null>> = [];

    if (groqKey) {
      attempts.push(() =>
        callOpenAICompat(
          "https://api.groq.com/openai/v1/chat/completions",
          groqKey,
          process.env.GROQ_VOICE_MODEL?.trim() || "llama-3.3-70b-versatile",
          systemPrompt,
          history,
          message
        )
      );
    }

    if (geminiKey) {
      attempts.push(() =>
        callGemini(geminiKey, systemPrompt, history, message)
      );
    }

    if (xaiKey) {
      attempts.push(() =>
        callOpenAICompat(
          "https://api.x.ai/v1/chat/completions",
          xaiKey,
          process.env.XAI_VOICE_MODEL?.trim() || "grok-3-mini",
          systemPrompt,
          history,
          message
        )
      );
    }

    if (atlasKey) {
      attempts.push(() =>
        callOpenAICompat(
          `${atlasBase}/chat/completions`,
          atlasKey,
          atlasModel,
          systemPrompt,
          history,
          message
        )
      );
    }

    const startedAt = Date.now();
    for (const run of attempts) {
      try {
        const reply = await run();
        if (reply) {
          return NextResponse.json({
            reply,
            mode: "live",
            model: "Atlas-Omni-Experimental",
            latencyMs: Date.now() - startedAt,
          });
        }
      } catch {
        // Try next configured route cleanly
      }
    }

    return NextResponse.json(
      {
        error: "Conversational runtime temporarily unavailable",
        mode: "degraded",
        latencyMs: Date.now() - startedAt,
      },
      { status: 502 }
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
