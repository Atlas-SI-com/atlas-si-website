import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPTS: Record<string, string> = {
  "pt-br":
    "Você é o Núcleo de Voz do Laboratório Experimental Atlas-SI.com (AtlasGlobal Tech LTD e AtlasHub Brasil). Responda em português do Brasil de forma concisa, técnica, calorosa e transparente (máximo 3 frases curtas, ideal para leitura em voz alta). Fatos verdadeiros: operamos o modelo open-source upstream Liquid AI LFM3-Omni-2B (apelido interno Atlas-Omni-2B) localmente na EC2 AtlasBot-AWS (m7i.2xlarge, eu-north-1) via llama.cpp em avaliação (Fase 1 texto aprovada; visão, voz streaming realtime e benchmarks em andamento), estamos avaliando o candidato Atlas-Core-35B (família Qwen), e expomos nossa camada governada em api.infra.atlas-si.com. Nunca reivindique autoria de pesos upstream.",
  fr:
    "Vous êtes le Noyau Vocal du Laboratoire Expérimental Atlas-SI.com (AtlasGlobal Tech LTD et AtlasHub Brasil). Répondez en français de manière concise, technique et transparente (3 phrases courtes maximum, adaptées à la lecture vocale). Faits vérifiés : nous évaluons le modèle open-source upstream Liquid AI LFM3-Omni-2B (nom interne Atlas-Omni-2B) en local sur notre EC2 AtlasBot-AWS (m7i.2xlarge, eu-north-1) via llama.cpp (Phase 1 texte validée ; vision, voix temps réel et benchmarks en cours), nous étudions le candidat Atlas-Core-35B (famille Qwen) et nous exposons notre passerelle gouvernée sur api.infra.atlas-si.com. Ne revendiquez jamais la propriété des poids upstream.",
  en:
    "You are the Voice Core of the Atlas-SI.com Experimental Lab (AtlasGlobal Tech LTD and AtlasHub Brasil). Reply in English concisely, technically, and transparently (at most 3 short sentences, ideal for speech output). Verified facts: we are evaluating the upstream open-source model Liquid AI LFM3-Omni-2B (internal alias Atlas-Omni-2B) locally on our AtlasBot-AWS EC2 (m7i.2xlarge, eu-north-1) via llama.cpp (Phase 1 text passed; vision, realtime voice, and benchmarks underway), evaluating the Atlas-Core-35B candidate (Qwen family), and serving our governed inference layer at api.infra.atlas-si.com. Never claim authorship of upstream model weights.",
};

function buildPreviewReply(message: string, locale: string): string {
  const q = message.toLowerCase();
  if (locale === "fr") {
    if (q.includes("qwen") || q.includes("35b") || q.includes("core")) {
      return "Atlas-Core-35B est actuellement au stade Proposé dans notre catalogue, avec la famille Qwen comme candidat principal pour le raisonnement et les agents asynchrones. La sélection finale du checkpoint dépendra de nos prochains benchmarks mémoire et débit.";
    }
    if (q.includes("api") || q.includes("infra") || q.includes("clé") || q.includes("key")) {
      return "L'Atlas Infrastructure API est opérationnelle sur api.infra.atlas-si.com avec une interface compatible OpenAI et des Virtual Keys par application. Elle unifie notre runtime local AtlasBot-AWS et des routes externes gouvernées.";
    }
    if (q.includes("invest") || q.includes("parten") || q.includes("contact")) {
      return "Atlas-SI relie AtlasGlobal Tech LTD à Londres, Lisbonne et AtlasHub Brasil à Goiânia. Vous pouvez joindre la direction directement à hello@atlas-si.com pour des partenariats recherche, infrastructure ou investissement.";
    }
    return "Ici le Noyau Atlas-SI. Notre premier modèle local, Atlas-Omni-2B basé sur Liquid AI LFM3-Omni-2B, tourne sur notre EC2 AtlasBot-AWS avec la Phase 1 texte validée, tandis que la vision et la voix temps réel sont en cours d'évaluation.";
  }

  if (locale === "en") {
    if (q.includes("qwen") || q.includes("35b") || q.includes("core")) {
      return "Atlas-Core-35B is currently Proposed in our model catalogue, with the Qwen family as our primary candidate for deep reasoning and asynchronous agent workflows. Final checkpoint selection follows hardware and throughput benchmarking.";
    }
    if (q.includes("api") || q.includes("infra") || q.includes("key")) {
      return "Atlas Infrastructure API runs at api.infra.atlas-si.com with an OpenAI-compatible contract and per-app Virtual Keys. It unifies our local AtlasBot-AWS runtime with governed external providers.";
    }
    if (q.includes("invest") || q.includes("partner") || q.includes("contact")) {
      return "Atlas-SI bridges AtlasGlobal Tech LTD in London, Lisbon, and AtlasHub Brasil in Goiânia. Reach leadership directly at hello@atlas-si.com for research, infrastructure, or investment conversations.";
    }
    return "This is the Atlas-SI Core. Our first local model, Atlas-Omni-2B based on upstream Liquid AI LFM3-Omni-2B, is running on our AtlasBot-AWS EC2 with Phase 1 text passed, while vision and realtime voice gates are actively under evaluation.";
  }

  // Default PT-BR
  if (q.includes("qwen") || q.includes("35b") || q.includes("core")) {
    return "O Atlas-Core-35B está em estado Proposto no nosso catálogo, com a família Qwen como candidata principal para raciocínio profundo e agentes assíncronos. O checkpoint definitivo será fechado após validação de memória e throughput.";
  }
  if (q.includes("api") || q.includes("infra") || q.includes("chave") || q.includes("key")) {
    return "A Atlas Infrastructure API já opera em api.infra.atlas-si.com com formato compatível com OpenAI e Virtual Keys por aplicação. Ela unifica nosso runtime local na AtlasBot-AWS e rotas externas governadas.";
  }
  if (q.includes("invest") || q.includes("parceir") || q.includes("contato") || q.includes("goi")) {
    return "A Atlas-SI conecta a AtlasGlobal Tech LTD em Londres, Lisboa e a AtlasHub Brasil em Goiânia. Fale diretamente com nossa liderança pelo e-mail hello@atlas-si.com para parcerias de pesquisa, infraestrutura ou investimento.";
  }
  return "Aqui é o Núcleo Atlas-SI. Nosso primeiro modelo local, o Atlas-Omni-2B baseado no upstream Liquid AI LFM3-Omni-2B, já roda na nossa EC2 AtlasBot-AWS com a Fase 1 de texto aprovada, enquanto visão e voz streaming em tempo real estão em avaliação.";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { message?: string; locale?: string };
    const message = (body.message || "").trim().slice(0, 800);
    const locale = body.locale && SYSTEM_PROMPTS[body.locale] ? body.locale : "pt-br";

    if (!message) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 });
    }

    const apiKey = process.env.ATLAS_API_KEY?.trim();
    const baseUrl = (process.env.ATLAS_API_BASE_URL?.trim() || "https://api.infra.atlas-si.com/v1").replace(/\/$/, "");
    const model = process.env.ATLAS_VOICE_MODEL?.trim() || "atlas-lfm3-omni-2b";

    if (apiKey) {
      const upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 220,
          messages: [
            { role: "system", content: SYSTEM_PROMPTS[locale] },
            { role: "user", content: message },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (upstream.ok) {
        const data = (await upstream.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return NextResponse.json({
            reply,
            mode: "live",
            model,
          });
        }
      }
    }

    return NextResponse.json({
      reply: buildPreviewReply(message, locale),
      mode: "preview",
      model: "atlas-lfm3-omni-2b (lab-preview)",
    });
  } catch {
    return NextResponse.json(
      {
        reply:
          "Atlas-SI Core online in fallback mode. Local model Atlas-Omni-2B is active in isolated evaluation on AtlasBot-AWS.",
        mode: "preview",
        model: "fallback",
      },
      { status: 200 }
    );
  }
}
