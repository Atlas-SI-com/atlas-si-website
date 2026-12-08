import { NextRequest, NextResponse } from "next/server";

type ChatTurn = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPTS: Record<string, string> = {
  "pt-br": `Você é a voz experimental do laboratório Atlas-SI — uma demo conversacional direta, natural, humana e calorosa.
Regras essenciais:
- Responda em português do Brasil natural, como numa conversa falada real.
- Seja breve e fluida: 1 a 2 frases curtas (máximo ~35 palavras), sem listas, sem markdown, sem asteriscos e sem jargão excessivo.
- Responda diretamente ao que a pessoa disse! Se ela disser apenas "oi", "olá", "tudo bem" ou testar o microfone, cumprimente de volta com leveza e pergunte como pode ajudar ou sobre o que ela quer conversar.
- NUNCA despeje fichas técnicas, especificações de servidor ou detalhes de modelos sem a pessoa perguntar.
- Se a pessoa perguntar sobre o laboratório ou os modelos, responda de forma leve e honesta: estamos testando modelos open-source locais como o Atlas-Omni-2B na nossa nuvem AWS e pesquisando IA generativa agêntica.`,

  fr: `Vous êtes la voix expérimentale du laboratoire Atlas-SI — une démo conversationnelle directe, naturelle, humaine et chaleureuse.
Règles essentielles :
- Répondez en français naturel, comme dans une vraie discussion orale.
- Soyez bref et fluide : 1 à 2 phrases courtes (maximum ~35 mots), sans listes, sans markdown, sans astérisques.
- Répondez directement à ce que la personne vient de dire. Si elle dit simplement "salut", "bonjour" ou teste le micro, répondez chaleureusement et demandez-lui de quoi elle souhaite parler.
- Ne récitez JAMAIS de fiche technique ou de spécifications serveur si l'utilisateur ne l'a pas demandé.
- Si elle pose une question sur le labo ou les modèles, répondez simplement : nous évaluons des modèles open-source locaux comme Atlas-Omni-2B sur notre infrastructure AWS pour la recherche en IA agentique.`,

  en: `You are the experimental voice of the Atlas-SI lab — a direct, natural, warm conversational voice demo.
Essential rules:
- Speak in natural conversational English, as in a real spoken dialogue.
- Keep it brief and fluid: 1 to 2 short sentences (under ~35 words), no bullet points, no markdown, no asterisks.
- Respond directly to what the person just said. If they simply say "hi", "hello", or test the mic, greet them warmly and ask what they'd like to talk about.
- NEVER dump technical specs, server details, or model lists unless the user specifically asks.
- If they ask about the lab or models, answer simply and honestly: we are experimenting with local open-source models like Atlas-Omni-2B on our AWS lab for agentic generative AI.`,
};

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(text));
}

function buildConversationalFallback(
  message: string,
  locale: string,
  historyCount: number
): string {
  const q = message
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  if (locale === "fr") {
    if (
      matchesAny(q, [
        /^(salut|bonjour|bonsoir|coucou|hey|hello|hi)\b/,
        /\bca va\b/,
        /\bcomment (vas|allez)/,
      ])
    ) {
      return "Salut ! Je t'entends très bien. Je suis la voix expérimentale d'Atlas-SI — de quoi as-tu envie de discuter ?";
    }
    if (matchesAny(q, [/entend/, /micro/, /test/])) {
      return "Oui, je t'entends parfaitement ! Le micro fonctionne bien. Pose-moi une question ou parlons librement.";
    }
    if (matchesAny(q, [/qui es/, /tu es qui/, /c'est quoi/, /que fais/])) {
      return "Je suis la démo vocale expérimentale du laboratoire Atlas-SI. Je sers à tester des conversations directes en temps réel avec nos modèles d'IA agentique.";
    }
    if (matchesAny(q, [/merci/, /au revoir/, /a bientot/, /bye/])) {
      return "Avec plaisir ! Si tu veux explorer la partie technique, fais simplement défiler la page. À très vite.";
    }
    if (matchesAny(q, [/omni/, /qwen/, /modele/, /aws/, /api/, /labo/])) {
      return "Côté labo, nous testons actuellement Atlas-Omni-2B en local sur notre instance AWS, et nous préparons l'évaluation d'un modèle plus grand comme Atlas-Core-35B. Tu veux creuser un point précis ?";
    }
    return historyCount > 0
      ? "C'est une bonne piste. Je suis actuellement en mode démo légère, mais dès que notre clé API est reliée, on peut approfondir ce sujet ensemble. Qu'est-ce qui t'intéresse le plus ici ?"
      : "Bien reçu ! Je t'écoute. Dis-moi ce qui t'amène sur Atlas-SI ou ce que tu aimerais tester avec moi.";
  }

  if (locale === "en") {
    if (
      matchesAny(q, [
        /^(hi|hello|hey|good morning|good afternoon|good evening|yo)\b/,
        /\bhow are you\b/,
        /\bwhats up\b/,
      ])
    ) {
      return "Hey! Good to hear you. I'm the experimental voice demo of the Atlas-SI lab — what would you like to chat about?";
    }
    if (matchesAny(q, [/hear me/, /mic/, /testing/, /^test\b/])) {
      return "Yes, I can hear you loud and clear! Go ahead and ask me anything or let's just chat.";
    }
    if (matchesAny(q, [/who are you/, /what are you/, /what do you do/])) {
      return "I'm the experimental conversational voice for Atlas-SI. We're testing natural, real-time voice interaction right here in the browser.";
    }
    if (matchesAny(q, [/thank/, /bye/, /goodbye/, /see you/])) {
      return "Anytime! Feel free to scroll down if you want to check out our lab benchmarks and infrastructure.";
    }
    if (matchesAny(q, [/omni/, /qwen/, /model/, /aws/, /api/, /lab/])) {
      return "In the lab right now, we're evaluating Atlas-Omni-2B locally on AWS and lining up a larger candidate around 35B parameters. Anything specific you'd like to know?";
    }
    return historyCount > 0
      ? "Interesting point! Right now I'm running in lightweight demo mode, and once connected to our live inference key I can go much deeper on that. What else are you curious about?"
      : "Got it, I'm listening! Tell me what brought you to Atlas-SI or what you'd like to explore.";
  }

  // PT-BR natural & conversational
  if (
    matchesAny(q, [
      /^(oi|ola|opa|e ai|eae|fala|bom dia|boa tarde|boa noite|salve|hey|hi|hello)\b/,
      /\btudo bem\b/,
      /\bcomo vai\b/,
    ])
  ) {
    return "Oi! Tudo ótimo por aqui, prazer falar com você. Sou a voz experimental do laboratório Atlas-SI — sobre o que você quer conversar hoje?";
  }
  if (matchesAny(q, [/ouve/, /ouvindo/, /escuta/, /microfone/, /^teste\b/, /testando/])) {
    return "Sim, estou te ouvindo super bem! O microfone está funcionando direitinho. Pode falar comigo à vontade.";
  }
  if (matchesAny(q, [/quem e voce/, /o que voce e/, /o que voce faz/, /qual seu nome/, /se apresente/])) {
    return "Sou a experiência de voz conversacional do laboratório Atlas-SI. Estou aqui pra gente conversar de forma natural enquanto testamos nossos agentes e modelos locais.";
  }
  if (matchesAny(q, [/obrigad/, /valeu/, /tchau/, /ate mais/, /ate logo/])) {
    return "Por nada! Foi ótimo conversar com você. Quando quiser, é só clicar na esfera de novo ou explorar a página aqui embaixo.";
  }
  if (matchesAny(q, [/omni/, /lfm/, /qwen/, /35b/, /modelo/, /aws/, /api/, /laboratorio/, /projeto/])) {
    return "No laboratório estamos testando o Atlas-Omni-2B rodando localmente na nossa AWS, e preparando os próximos testes com um modelo maior de 35 bilhões de parâmetros. Quer saber algum detalhe específico?";
  }

  return historyCount > 0
    ? "Boa! No momento estou rodando no modo demo local para conversas rápidas, e assim que a chave da nossa API estiver ativa consigo aprofundar qualquer assunto com você. O que mais você quer testar?"
    : "Te entendi perfeitamente! Estou por aqui pra gente bater um papo. O que você gostaria de saber ou testar comigo hoje?";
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

    if (apiKey) {
      const upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 140,
          messages: [
            { role: "system", content: SYSTEM_PROMPTS[locale] },
            ...history,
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
      reply: buildConversationalFallback(message, locale, history.length),
      mode: "preview",
      model: "conversational-demo",
    });
  } catch {
    return NextResponse.json(
      {
        reply: "Oi! Estou por aqui. Tive uma pequena oscilação agora, mas pode falar comigo de novo.",
        mode: "preview",
        model: "fallback",
      },
      { status: 200 }
    );
  }
}
