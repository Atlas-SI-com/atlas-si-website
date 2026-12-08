export type Locale = "pt-br" | "fr" | "en";

export const LOCALES: Locale[] = ["pt-br", "fr", "en"];

export const LOCALE_LABELS: Record<Locale, string> = {
  "pt-br": "PT-BR",
  fr: "FR",
  en: "EN",
};

export interface EvalGate {
  step: string;
  label: string;
  status: "pass" | "testing" | "next" | "planned";
  detail: string;
}

export interface EcosystemProject {
  name: string;
  domain: string;
  href: string;
  stage: string;
  stageTone: "live" | "sprint" | "lab";
  summary: string;
}

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    lab: string;
    models: string;
    api: string;
    ecosystem: string;
    investors: string;
    github: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    voiceIdleCta: string;
    voiceListeningCta: string;
    voiceThinkingCta: string;
    voiceSpeakingCta: string;
    voiceStopCta: string;
    exploreCta: string;
    textPromptPlaceholder: string;
    sendLabel: string;
    voiceHint: string;
    nodeTelemetryLabel: string;
    liveModeLabel: string;
    previewModeLabel: string;
    tubeHint: string;
  };
  models: {
    eyebrow: string;
    title: string;
    subtitle: string;
    omniTag: string;
    omniTitle: string;
    omniUpstream: string;
    omniSummary: string;
    omniSpecs: Array<{ label: string; value: string }>;
    omniGatesTitle: string;
    omniGates: EvalGate[];
    coreTag: string;
    coreTitle: string;
    coreUpstream: string;
    coreSummary: string;
    coreSpecs: Array<{ label: string; value: string }>;
    provenanceTitle: string;
    provenanceSubtitle: string;
    provenanceClasses: Array<{
      code: string;
      title: string;
      desc: string;
    }>;
  };
  api: {
    eyebrow: string;
    title: string;
    subtitle: string;
    endpointLabel: string;
    copyLabel: string;
    copiedLabel: string;
    catalogTitle: string;
    tableHeaders: { alias: string; route: string; note: string };
    aliases: Array<{ alias: string; route: string; note: string }>;
    docsCta: string;
  };
  ecosystem: {
    eyebrow: string;
    title: string;
    subtitle: string;
    projects: EcosystemProject[];
  };
  investors: {
    eyebrow: string;
    title: string;
    subtitle: string;
    pillars: Array<{ title: string; desc: string }>;
    ecosystemProgramsTitle: string;
    ecosystemProgramsNote: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    locations: string;
    entity: string;
  };
  footer: {
    tagline: string;
    general: string;
    developers: string;
    security: string;
    rights: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  "pt-br": {
    meta: {
      title: "Atlas-SI — Laboratório Experimental e Pesquisa em IA Generativa Agêntica",
      description:
        "Pesquisa aplicada, engenharia de modelos open-source locais (Atlas-Omni-2B, Atlas-Core-35B) e infraestrutura de inferência governada em IA Generativa Agêntica.",
    },
    nav: {
      lab: "Laboratório",
      models: "Modelos & Fases",
      api: "Infra API",
      ecosystem: "Ecossistema",
      investors: "Investidores",
      github: "GitHub",
    },
    hero: {
      eyebrow: "LABORATÓRIO EXPERIMENTAL · IA GENERATIVA AGÊNTICA",
      title: "O núcleo vivo da pesquisa em IA agêntica.",
      subtitle:
        "Pesquisamos, avaliamos e operamos modelos open-source locais na nossa infraestrutura AWS — com transparência radical de proveniência, benchmarks reprodutíveis e inferência governada.",
      voiceIdleCta: "Falar com o Núcleo",
      voiceListeningCta: "Ouvindo você...",
      voiceThinkingCta: "Processando no Núcleo...",
      voiceSpeakingCta: "Núcleo respondendo...",
      voiceStopCta: "Encerrar voz",
      exploreCta: "Explorar a Engenharia",
      textPromptPlaceholder: "Ou escreva ao Núcleo Atlas-SI (ex.: estado do Atlas-Omni-2B)...",
      sendLabel: "Enviar",
      voiceHint: "Microfone em tempo real · A esfera pulsa com a voz e a telemetria da AtlasBot-AWS",
      nodeTelemetryLabel: "ATLASBOT-AWS · EU-NORTH-1",
      liveModeLabel: "API LIVE",
      previewModeLabel: "LAB VOICE PREVIEW",
      tubeHint: "Mova o cursor para gravitar os campos luminosos",
    },
    models: {
      eyebrow: "ATLAS MODEL FAMILY · TRANSPARÊNCIA E PROVENIÊNCIA",
      title: "Modelos em avaliação real, sem caixas-pretas.",
      subtitle:
        "Cada modelo integrado ou derivado no laboratório possui revisão imutável, verificação SHA-256, perfil de hardware documentado e critérios objetivos antes de qualquer promoção a produção.",
      omniTag: "EM AVALIAÇÃO · FASE 1 PASS",
      omniTitle: "Atlas-Omni-2B",
      omniUpstream: "Base UPSTREAM: Liquid AI · LFM3-Omni-2B (GGUF Q4_K_M + mmproj)",
      omniSummary:
        "Nosso primeiro modelo multimodal open-source em execução local isolada na EC2 AtlasBot-AWS. Foco em interação multimodal de baixa latência e pesquisa de voz streaming em português.",
      omniSpecs: [
        { label: "Host / Instância", value: "AtlasBot-AWS · m7i.2xlarge (8 vCPU, 30 GiB RAM)" },
        { label: "Runtime Local", value: "llama.cpp server (container isolado 4 vCPU / 10 GiB)" },
        { label: "Memória em Load", value: "~1.53 GiB RAM (idle observado)" },
        { label: "Licença Upstream", value: "LFM Open License v1.0 (lfm1.0)" },
      ],
      omniGatesTitle: "Fases de Teste e Implementação",
      omniGates: [
        {
          step: "01",
          label: "Integridade SHA-256 & Load GGUF + mmproj",
          status: "pass",
          detail: "Artefactos verificados contra revisão imutável no Hugging Face.",
        },
        {
          step: "02",
          label: "Health, Catálogo & Geração em Português",
          status: "pass",
          detail: "GET /health 200 OK e POST /v1/chat/completions validados localmente.",
        },
        {
          step: "03",
          label: "Compreensão Visual (Vision Input)",
          status: "testing",
          detail: "Bateria controlada de imagens técnicas e documentos em curso.",
        },
        {
          step: "04",
          label: "Entrada de Áudio & ASR em Português",
          status: "testing",
          detail: "Validação de precisão de transcrição PT-BR/PT-PT e ruído ambiente.",
        },
        {
          step: "05",
          label: "Síntese de Voz (TTS) & /v1/realtime WebSocket",
          status: "next",
          detail: "Streaming bidirecional de áudio para ligação direta ao Núcleo.",
        },
        {
          step: "06",
          label: "Benchmarks TTFT, tok/s, Concorrência & Licença",
          status: "planned",
          detail: "Medição de carga real antes de promoção para Validated.",
        },
      ],
      coreTag: "PROPOSTO · EM VALIDAÇÃO DE HARDWARE",
      coreTitle: "Atlas-Core-35B",
      coreUpstream: "Candidato UPSTREAM: Família Qwen (Qwen4-35B ou checkpoint a validar)",
      coreSummary:
        "Candidato principal para raciocínio profundo, engenharia de software assistida e workflows agênticos assíncronos. Checkpoint exato, quantização e perfil de memória serão fixados após benchmarks.",
      coreSpecs: [
        { label: "Workload Alvo", value: "Raciocínio, código e orquestração agêntica assíncrona" },
        { label: "Proveniência", value: "UPSTREAM (sem reivindicação de pesos originais)" },
        { label: "Estado Atual", value: "Proposed — seleção de quantização e hardware" },
        { label: "Próximo Marco", value: "Benchmark de memória e throughput em infraestrutura Atlas" },
      ],
      provenanceTitle: "Política de Proveniência de Modelos",
      provenanceSubtitle:
        "Hospedar, rotear ou quantizar um modelo não cria autoria sobre seus pesos. Classificamos cada sistema em três níveis auditáveis:",
      provenanceClasses: [
        {
          code: "UPSTREAM",
          title: "Integração Operacional",
          desc: "Modelos de terceiros avaliados ou servidos em infraestrutura Atlas, preservando integralmente autoria e licença do publicador.",
        },
        {
          code: "ATLAS-DERIVED",
          title: "Modelo Derivado",
          desc: "Adaptações com fine-tuning, LoRA, destilação ou quantização documentada, incluindo base exata e direitos dos dados de treino.",
        },
        {
          code: "ATLAS-DEVELOPED",
          title: "Desenvolvimento Original",
          desc: "Reservado exclusivamente a modelos com proveniência original de treinamento e avaliação publicamente demonstrável.",
        },
      ],
    },
    api: {
      eyebrow: "ATLAS INFRASTRUCTURE API · CAMADA GOVERNADA DE INFERÊNCIA",
      title: "Uma API. Múltiplos modelos. Controle total.",
      subtitle:
        "Interface compatível com OpenAI em api.infra.atlas-si.com que unifica modelos locais da infraestrutura Atlas e provedores externos com Virtual Keys por aplicação.",
      endpointLabel: "Endpoint Base",
      copyLabel: "Copiar",
      copiedLabel: "Copiado",
      catalogTitle: "Aliases Publicados na Camada Atlas",
      tableHeaders: { alias: "Alias API", route: "Rota / Família", note: "Classificação" },
      aliases: [
        {
          alias: "atlas-lfm3-omni-2b",
          route: "Liquid AI LFM3-Omni-2B (AtlasBot-AWS)",
          note: "UPSTREAM servido em infra local Atlas",
        },
        {
          alias: "atlas-gemini-flash-visao",
          route: "Gemini 2.5 Flash",
          note: "Rota externa multimodal",
        },
        {
          alias: "atlas-nemotron-120b-visao-free",
          route: "NVIDIA NIM · Nemotron 3.5 Super VL 120B",
          note: "Visão & raciocínio via NIM",
        },
        {
          alias: "atlas-nemotron-550b-raciocinio-free",
          route: "NVIDIA NIM · Nemotron 3 Ultra 550B",
          note: "Raciocínio pesado via NIM",
        },
        {
          alias: "atlas-groq-llama-rapido-free",
          route: "Groq · GPT-OSS 120B",
          note: "Baixa latência externa",
        },
        {
          alias: "atlas-free-auto",
          route: "Seleção automática configurada",
          note: "Rota dinâmica não determinística",
        },
      ],
      docsCta: "Ver documentação técnica no GitHub",
    },
    ecosystem: {
      eyebrow: "ECOSSISTEMA APLICADO · VERDADE EDITORIAL",
      title: "Da pesquisa ao mundo real — com transparência de estágio.",
      subtitle:
        "Nossa pesquisa alimenta produtos e comunidades do ecossistema AtlasHub.SI. Cada iniciativa exibe seu estágio real de maturidade.",
      projects: [
        {
          name: "Atlas-Tutor",
          domain: "tutor.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "MVP EM SPRINT",
          stageTone: "sprint",
          summary:
            "Tutor pessoal de IA com 6 companheiros pedagógicos especializados, preparado para o ano letivo brasileiro.",
        },
        {
          name: "AtlasClub Campus",
          domain: "club.atlashub.si",
          href: "https://club.atlashub.si",
          stage: "ATIVO",
          stageTone: "live",
          summary:
            "Casa única de comunidades (PT-BR e FR), formações da Atlas Academy, biblioteca curatorial e projetos abertos.",
        },
        {
          name: "AtlasRadar & AtlasNews",
          domain: "radar.atlashub.si",
          href: "https://radar.atlashub.si",
          stage: "ATIVO · UPGRADE 3D",
          stageTone: "live",
          summary:
            "Monitoramento 24h de IA, tecnologia e negócios em tempo real, integrado à linha editorial audiovisual.",
        },
        {
          name: "AtlasDesk Suite",
          domain: "desk.atlashub.si",
          href: "https://desk.atlashub.si",
          stage: "EM MATURAÇÃO",
          stageTone: "sprint",
          summary:
            "Operação conversacional, CRM multicanal e segundo cérebro empresarial em fase de consolidação operacional.",
        },
        {
          name: "AtlasBot Core",
          domain: "bot.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "LABORATÓRIO",
          stageTone: "lab",
          summary:
            "Runtime agêntico corporativo e times de agentes em validação de multi-tenancy e governança.",
        },
      ],
    },
    investors: {
      eyebrow: "INSTITUCIONAL · INVESTIDORES & PARCEIROS",
      title: "Construindo soberania técnica em IA Agêntica entre Europa e Brasil.",
      subtitle:
        "Unimos engenharia disciplinada, infraestrutura híbrida (modelos locais open-source + roteamento multi-provider) e distribuição própria de produtos e comunidades.",
      pillars: [
        {
          title: "Infraestrutura Híbrida e Controle de Custos",
          desc: "Capacidade de rodar modelos open-source locais em AWS combinada a roteamento inteligente por Virtual Keys reduz dependência de um único fornecedor.",
        },
        {
          title: "Governança e Auditabilidade desde o Dia 1",
          desc: "Proveniência documentada, verificação criptográfica de artefatos e fronteiras claras entre laboratório e produção.",
        },
        {
          title: "Presença Global com Raiz no Brasil",
          desc: "Operação conectando AtlasGlobal Tech LTD (Londres), Hub Lisboa e AtlasHub Brasil (Goiânia/GO) com foco em IA aplicada e EdTech.",
        },
      ],
      ecosystemProgramsTitle: "Ecossistema Tecnológico & Programas",
      ecosystemProgramsNote:
        "Construímos e aprendemos com programas e plataformas globais (Google for Developers, Google Cloud, NVIDIA Developer, AWS Startups). Estas referências identificam ecossistemas técnicos relevantes e não implicam patrocínio ou endosso formal.",
      ctaTitle: "Quer investir, pesquisar ou construir conosco?",
      ctaSubtitle:
        "Aberto a investidores-anjo, fundos deep-tech, parceiros de infraestrutura GPU/Cloud e pesquisadores independentes.",
      ctaPrimary: "Falar com a Direção",
      ctaSecondary: "Explorar Org Atlas-SI-com",
      locations: "Londres, Reino Unido · Lisboa, Portugal · Goiânia, Brasil",
      entity: "AtlasGlobal Tech LTD · AtlasHub Brasil",
    },
    footer: {
      tagline: "Superintelligence · Research · Engineering · Deployment",
      general: "Geral",
      developers: "Developers",
      security: "Segurança",
      rights: "Atlas-SI.com — Laboratório Experimental e Pesquisa em IA Generativa Agêntica.",
    },
  },

  fr: {
    meta: {
      title: "Atlas-SI — Laboratoire Expérimental et Recherche en IA Générative Agentique",
      description:
        "Recherche appliquée, ingénierie de modèles open-source locaux (Atlas-Omni-2B, Atlas-Core-35B) et infrastructure d'inférence gouvernée en IA Agentique.",
    },
    nav: {
      lab: "Laboratoire",
      models: "Modèles & Phases",
      api: "Infra API",
      ecosystem: "Écosystème",
      investors: "Investisseurs",
      github: "GitHub",
    },
    hero: {
      eyebrow: "LABORATOIRE EXPÉRIMENTAL · IA GÉNÉRATIVE AGENTIQUE",
      title: "Le cœur vivant de la recherche en IA agentique.",
      subtitle:
        "Nous recherchons, évaluons et exploitons des modèles open-source locaux sur notre infrastructure AWS — avec transparence radicale de provenance, benchmarks reproductibles et inférence gouvernée.",
      voiceIdleCta: "Parler au Noyau",
      voiceListeningCta: "À l'écoute...",
      voiceThinkingCta: "Traitement dans le Noyau...",
      voiceSpeakingCta: "Le Noyau répond...",
      voiceStopCta: "Arrêter la voix",
      exploreCta: "Explorer l'Ingénierie",
      textPromptPlaceholder: "Ou écrivez au Noyau Atlas-SI (ex. : statut d'Atlas-Omni-2B)...",
      sendLabel: "Envoyer",
      voiceHint: "Microphone temps réel · La sphère pulse au rythme de la voix et d'AtlasBot-AWS",
      nodeTelemetryLabel: "ATLASBOT-AWS · EU-NORTH-1",
      liveModeLabel: "API LIVE",
      previewModeLabel: "LAB VOICE PREVIEW",
      tubeHint: "Déplacez le curseur pour faire graviter les champs lumineux",
    },
    models: {
      eyebrow: "ATLAS MODEL FAMILY · TRANSPARENCE & PROVENANCE",
      title: "Des modèles en évaluation réelle, sans boîte noire.",
      subtitle:
        "Chaque modèle intégré ou dérivé au laboratoire dispose d'une révision immuable, d'une vérification SHA-256, d'un profil matériel documenté et de critères objectifs avant toute mise en production.",
      omniTag: "EN ÉVALUATION · PHASE 1 PASS",
      omniTitle: "Atlas-Omni-2B",
      omniUpstream: "Base UPSTREAM : Liquid AI · LFM3-Omni-2B (GGUF Q4_K_M + mmproj)",
      omniSummary:
        "Notre premier modèle multimodal open-source déployé localement et de manière isolée sur l'EC2 AtlasBot-AWS. Dédié à l'interaction multimodale basse latence et à la recherche vocale en streaming.",
      omniSpecs: [
        { label: "Hôte / Instance", value: "AtlasBot-AWS · m7i.2xlarge (8 vCPU, 30 GiB RAM)" },
        { label: "Runtime Local", value: "llama.cpp server (conteneur isolé 4 vCPU / 10 GiB)" },
        { label: "Mémoire au chargement", value: "~1.53 GiB RAM (observé au repos)" },
        { label: "Licence Upstream", value: "LFM Open License v1.0 (lfm1.0)" },
      ],
      omniGatesTitle: "Phases de Test et d'Implémentation",
      omniGates: [
        {
          step: "01",
          label: "Intégrité SHA-256 & Chargement GGUF + mmproj",
          status: "pass",
          detail: "Artefacts vérifiés sur une révision immuable Hugging Face.",
        },
        {
          step: "02",
          label: "Health, Catalogue & Génération Texte",
          status: "pass",
          detail: "GET /health 200 OK et POST /v1/chat/completions validés en local.",
        },
        {
          step: "03",
          label: "Compréhension Visuelle (Vision Input)",
          status: "testing",
          detail: "Batterie contrôlée d'images techniques et de documents en cours.",
        },
        {
          step: "04",
          label: "Entrée Audio & ASR Multilingue",
          status: "testing",
          detail: "Évaluation de la précision de transcription et de la robustesse au bruit.",
        },
        {
          step: "05",
          label: "Synthèse Vocale (TTS) & /v1/realtime WebSocket",
          status: "next",
          detail: "Streaming audio bidirectionnel connecté directement au Noyau.",
        },
        {
          step: "06",
          label: "Benchmarks TTFT, tok/s, Concurrence & Licence",
          status: "planned",
          detail: "Mesure en charge réelle avant toute promotion vers Validated.",
        },
      ],
      coreTag: "PROPOSÉ · VALIDATION MATÉRIELLE",
      coreTitle: "Atlas-Core-35B",
      coreUpstream: "Candidat UPSTREAM : Famille Qwen (Qwen4-35B ou checkpoint à valider)",
      coreSummary:
        "Candidat principal pour le raisonnement avancé, le développement logiciel assisté et les workflows agentiques asynchrones. Le checkpoint exact et la quantification seront validés après benchmark.",
      coreSpecs: [
        { label: "Charge cible", value: "Raisonnement, code et orchestration agentique asynchrone" },
        { label: "Provenance", value: "UPSTREAM (aucune revendication sur les poids d'origine)" },
        { label: "Statut actuel", value: "Proposed — sélection de la quantification et du matériel" },
        { label: "Prochaine étape", value: "Benchmark mémoire et débit sur infrastructure Atlas" },
      ],
      provenanceTitle: "Politique de Provenance des Modèles",
      provenanceSubtitle:
        "Héberger, router ou quantifier un modèle ne confère pas la propriété de ses poids. Nous classons chaque système en trois catégories auditables :",
      provenanceClasses: [
        {
          code: "UPSTREAM",
          title: "Intégration Opérationnelle",
          desc: "Modèles tiers évalués ou servis sur infrastructure Atlas, en respectant intégralement la licence et la paternité de l'éditeur.",
        },
        {
          code: "ATLAS-DERIVED",
          title: "Modèle Dérivé",
          desc: "Adaptations documentées (fine-tuning, LoRA, distillation ou quantification), incluant la révision de base et les droits des données.",
        },
        {
          code: "ATLAS-DEVELOPED",
          title: "Développement Original",
          desc: "Réservé strictement aux modèles dont la provenance d'entraînement originale est démontrable et publiée.",
        },
      ],
    },
    api: {
      eyebrow: "ATLAS INFRASTRUCTURE API · COUCHE D'INFÉRENCE GOUVERNÉE",
      title: "Une API. Plusieurs modèles. Contrôle total.",
      subtitle:
        "Interface compatible OpenAI sur api.infra.atlas-si.com unifiant nos modèles locaux Atlas et des fournisseurs externes via des Virtual Keys par application.",
      endpointLabel: "Endpoint de Base",
      copyLabel: "Copier",
      copiedLabel: "Copié",
      catalogTitle: "Alias Publiés sur la Couche Atlas",
      tableHeaders: { alias: "Alias API", route: "Route / Famille", note: "Classification" },
      aliases: [
        {
          alias: "atlas-lfm3-omni-2b",
          route: "Liquid AI LFM3-Omni-2B (AtlasBot-AWS)",
          note: "UPSTREAM servi sur infrastructure locale Atlas",
        },
        {
          alias: "atlas-gemini-flash-visao",
          route: "Gemini 2.5 Flash",
          note: "Route externe multimodale",
        },
        {
          alias: "atlas-nemotron-120b-visao-free",
          route: "NVIDIA NIM · Nemotron 3.5 Super VL 120B",
          note: "Vision & raisonnement via NIM",
        },
        {
          alias: "atlas-nemotron-550b-raciocinio-free",
          route: "NVIDIA NIM · Nemotron 3 Ultra 550B",
          note: "Raisonnement avancé via NIM",
        },
        {
          alias: "atlas-groq-llama-rapido-free",
          route: "Groq · GPT-OSS 120B",
          note: "Basse latence externe",
        },
        {
          alias: "atlas-free-auto",
          route: "Sélection automatique configurée",
          note: "Route dynamique non déterministe",
        },
      ],
      docsCta: "Consulter la documentation sur GitHub",
    },
    ecosystem: {
      eyebrow: "ÉCOSYSTÈME APPLIQUÉ · VÉRITÉ ÉDITORIALE",
      title: "De la recherche au terrain — avec transparence sur la maturité.",
      subtitle:
        "Nos recherches alimentent les produits et communautés AtlasHub.SI. Chaque projet affiche honnêtement son niveau d'avancement.",
      projects: [
        {
          name: "Atlas-Tutor",
          domain: "tutor.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "MVP EN SPRINT",
          stageTone: "sprint",
          summary:
            "Tuteur IA personnel doté de 6 compagnons pédagogiques spécialisés, en préparation pour la rentrée scolaire au Brésil.",
        },
        {
          name: "AtlasClub Campus",
          domain: "club.atlashub.si",
          href: "https://club.atlashub.si",
          stage: "ACTIF",
          stageTone: "live",
          summary:
            "Maison unique des communautés (PT-BR et FR), formations Atlas Academy, bibliothèque curatoriale et projets ouverts.",
        },
        {
          name: "AtlasRadar & AtlasNews",
          domain: "radar.atlashub.si",
          href: "https://radar.atlashub.si",
          stage: "ACTIF · UPGRADE 3D",
          stageTone: "live",
          summary:
            "Veille temps réel 24h/24 IA, tech et business connectée à notre studio audiovisuel.",
        },
        {
          name: "AtlasDesk Suite",
          domain: "desk.atlashub.si",
          href: "https://desk.atlashub.si",
          stage: "EN MATURATION",
          stageTone: "sprint",
          summary:
            "Opérations conversationnelles, CRM omnicanal et second cerveau d'entreprise en phase de consolidation.",
        },
        {
          name: "AtlasBot Core",
          domain: "bot.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "LABORATOIRE",
          stageTone: "lab",
          summary:
            "Runtime agentique d'entreprise et équipes d'agents en validation multi-tenancy et gouvernance.",
        },
      ],
    },
    investors: {
      eyebrow: "INSTITUTIONNEL · INVESTISSEURS & PARTENAIRES",
      title: "Bâtir une souveraineté technique en IA Agentique entre Europe et Brésil.",
      subtitle:
        "Nous associons ingénierie disciplinée, infrastructure hybride (modèles locaux open-source + routage multi-fournisseurs) et distribution propre.",
      pillars: [
        {
          title: "Infrastructure Hybride & Maîtrise des Coûts",
          desc: "L'exécution locale de modèles open-source sur AWS combinée au routage par Virtual Keys élimine la dépendance à un fournisseur unique.",
        },
        {
          title: "Gouvernance & Auditabilité dès le Jour 1",
          desc: "Provenance documentée, vérification cryptographique des artefacts et séparation stricte entre laboratoire et production.",
        },
        {
          title: "Ancrage Europe – Amérique Latine",
          desc: "Opérations reliant AtlasGlobal Tech LTD (Londres), Hub Lisbonne et AtlasHub Brasil (Goiânia) autour de l'IA appliquée et l'EdTech.",
        },
      ],
      ecosystemProgramsTitle: "Écosystème Technologique & Programmes",
      ecosystemProgramsNote:
        "Nous construisons au sein de l'écosystème technologique mondial (Google for Developers, Google Cloud, NVIDIA Developer, AWS Startups). Ces mentions identifient des plateformes pertinentes sans impliquer de parrainage ou d'endossement formel.",
      ctaTitle: "Investir, collaborer ou mener des recherches avec nous ?",
      ctaSubtitle:
        "Ouvert aux investisseurs, fonds deep-tech, partenaires cloud/GPU et chercheurs indépendants.",
      ctaPrimary: "Contacter la Direction",
      ctaSecondary: "Explorer l'Org Atlas-SI-com",
      locations: "Londres, Royaume-Uni · Lisbonne, Portugal · Goiânia, Brésil",
      entity: "AtlasGlobal Tech LTD · AtlasHub Brasil",
    },
    footer: {
      tagline: "Superintelligence · Research · Engineering · Deployment",
      general: "Général",
      developers: "Développeurs",
      security: "Sécurité",
      rights: "Atlas-SI.com — Laboratoire Expérimental et Recherche en IA Générative Agentique.",
    },
  },

  en: {
    meta: {
      title: "Atlas-SI — Experimental Lab & Research in Agentic Generative AI",
      description:
        "Applied research, local open-source model engineering (Atlas-Omni-2B, Atlas-Core-35B), and governed inference infrastructure for Agentic Generative AI.",
    },
    nav: {
      lab: "Lab",
      models: "Models & Phases",
      api: "Infra API",
      ecosystem: "Ecosystem",
      investors: "Investors",
      github: "GitHub",
    },
    hero: {
      eyebrow: "EXPERIMENTAL LAB · AGENTIC GENERATIVE AI",
      title: "The living core of agentic AI research.",
      subtitle:
        "We research, benchmark, and operate local open-source models on our own AWS infrastructure — with radical provenance transparency, reproducible evaluations, and governed inference.",
      voiceIdleCta: "Speak to the Core",
      voiceListeningCta: "Listening...",
      voiceThinkingCta: "Core processing...",
      voiceSpeakingCta: "Core speaking...",
      voiceStopCta: "End voice",
      exploreCta: "Explore Engineering",
      textPromptPlaceholder: "Or message the Atlas-SI Core (e.g., Atlas-Omni-2B status)...",
      sendLabel: "Send",
      voiceHint: "Live microphone · The particle sphere pulses with voice and AtlasBot-AWS telemetry",
      nodeTelemetryLabel: "ATLASBOT-AWS · EU-NORTH-1",
      liveModeLabel: "API LIVE",
      previewModeLabel: "LAB VOICE PREVIEW",
      tubeHint: "Move cursor to gravitate the luminous fields",
    },
    models: {
      eyebrow: "ATLAS MODEL FAMILY · TRANSPARENCY & PROVENANCE",
      title: "Models under live evaluation — zero black boxes.",
      subtitle:
        "Every model integrated or adapted in our lab carries an immutable revision, SHA-256 verification, documented hardware profile, and objective evaluation gates before production promotion.",
      omniTag: "UNDER EVALUATION · PHASE 1 PASS",
      omniTitle: "Atlas-Omni-2B",
      omniUpstream: "UPSTREAM Base: Liquid AI · LFM3-Omni-2B (GGUF Q4_K_M + mmproj)",
      omniSummary:
        "Our first local multimodal open-source model running in an isolated container on AtlasBot-AWS EC2. Focused on low-latency multimodal interaction and streaming voice research.",
      omniSpecs: [
        { label: "Host / Instance", value: "AtlasBot-AWS · m7i.2xlarge (8 vCPU, 30 GiB RAM)" },
        { label: "Local Runtime", value: "llama.cpp server (isolated 4 vCPU / 10 GiB container)" },
        { label: "Observed Load RAM", value: "~1.53 GiB RAM (idle after load)" },
        { label: "Upstream License", value: "LFM Open License v1.0 (lfm1.0)" },
      ],
      omniGatesTitle: "Testing & Rollout Gates",
      omniGates: [
        {
          step: "01",
          label: "SHA-256 Integrity & GGUF + mmproj Load",
          status: "pass",
          detail: "Artifacts verified against pinned immutable Hugging Face revision.",
        },
        {
          step: "02",
          label: "Health, Catalogue & Text Generation",
          status: "pass",
          detail: "GET /health 200 OK and authenticated POST /v1/chat/completions verified.",
        },
        {
          step: "03",
          label: "Visual Understanding (Vision Input)",
          status: "testing",
          detail: "Controlled technical image and document benchmark suite underway.",
        },
        {
          step: "04",
          label: "Audio Input & Multilingual ASR",
          status: "testing",
          detail: "Evaluating transcription accuracy and background noise resilience.",
        },
        {
          step: "05",
          label: "Speech Output (TTS) & /v1/realtime WebSocket",
          status: "next",
          detail: "Bidirectional audio streaming wired directly into the Living Core.",
        },
        {
          step: "06",
          label: "TTFT, tok/s, Concurrency & License Review",
          status: "planned",
          detail: "Full load benchmarking prior to Validated promotion.",
        },
      ],
      coreTag: "PROPOSED · HARDWARE VALIDATION",
      coreTitle: "Atlas-Core-35B",
      coreUpstream: "UPSTREAM Candidate: Qwen Family (Qwen4-35B or checkpoint TBD)",
      coreSummary:
        "Primary candidate for deep reasoning, software engineering, and asynchronous agentic workflows. Exact checkpoint, quantization, and memory profile will be locked after benchmarking.",
      coreSpecs: [
        { label: "Target Workload", value: "Reasoning, coding & asynchronous agent orchestration" },
        { label: "Provenance", value: "UPSTREAM (no claim over original weights)" },
        { label: "Current Status", value: "Proposed — quantization & hardware sizing" },
        { label: "Next Milestone", value: "Memory footprint & throughput benchmark on Atlas infra" },
      ],
      provenanceTitle: "Model Provenance Governance",
      provenanceSubtitle:
        "Hosting, routing, or quantizing a model does not establish authorship of its weights. Every system is classified into three auditable tiers:",
      provenanceClasses: [
        {
          code: "UPSTREAM",
          title: "Operational Integration",
          desc: "Third-party models evaluated or served on Atlas infrastructure, preserving publisher ownership and licensing in full.",
        },
        {
          code: "ATLAS-DERIVED",
          title: "Derived Model",
          desc: "Documented adaptations via fine-tuning, LoRA, distillation, or quantization, with base revision and training data rights recorded.",
        },
        {
          code: "ATLAS-DEVELOPED",
          title: "Original Development",
          desc: "Strictly reserved for models with demonstrable original training and development provenance.",
        },
      ],
    },
    api: {
      eyebrow: "ATLAS INFRASTRUCTURE API · GOVERNED INFERENCE LAYER",
      title: "One API. Multiple models. Full governance.",
      subtitle:
        "An OpenAI-compatible gateway at api.infra.atlas-si.com unifying local Atlas-hosted models and external providers with per-application Virtual Keys.",
      endpointLabel: "Base Endpoint",
      copyLabel: "Copy",
      copiedLabel: "Copied",
      catalogTitle: "Published Atlas Layer Aliases",
      tableHeaders: { alias: "API Alias", route: "Route / Family", note: "Classification" },
      aliases: [
        {
          alias: "atlas-lfm3-omni-2b",
          route: "Liquid AI LFM3-Omni-2B (AtlasBot-AWS)",
          note: "UPSTREAM served on local Atlas infra",
        },
        {
          alias: "atlas-gemini-flash-visao",
          route: "Gemini 2.5 Flash",
          note: "External multimodal route",
        },
        {
          alias: "atlas-nemotron-120b-visao-free",
          route: "NVIDIA NIM · Nemotron 3.5 Super VL 120B",
          note: "Vision & reasoning via NIM",
        },
        {
          alias: "atlas-nemotron-550b-raciocinio-free",
          route: "NVIDIA NIM · Nemotron 3 Ultra 550B",
          note: "Heavy reasoning via NIM",
        },
        {
          alias: "atlas-groq-llama-rapido-free",
          route: "Groq · GPT-OSS 120B",
          note: "Low-latency external route",
        },
        {
          alias: "atlas-free-auto",
          route: "Configured automatic selection",
          note: "Non-deterministic dynamic route",
        },
      ],
      docsCta: "Read full technical docs on GitHub",
    },
    ecosystem: {
      eyebrow: "APPLIED ECOSYSTEM · EDITORIAL TRUTH",
      title: "From lab research to real products — with honest maturity labels.",
      subtitle:
        "Our research powers products and communities across the AtlasHub.SI ecosystem. Every initiative states its real stage of maturity.",
      projects: [
        {
          name: "Atlas-Tutor",
          domain: "tutor.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "MVP SPRINT",
          stageTone: "sprint",
          summary:
            "Personal AI tutor featuring 6 specialized learning companions, preparing for the Brazilian school year launch.",
        },
        {
          name: "AtlasClub Campus",
          domain: "club.atlashub.si",
          href: "https://club.atlashub.si",
          stage: "LIVE",
          stageTone: "live",
          summary:
            "Unified home for communities (PT-BR & FR), Atlas Academy courses, curated library, and open projects.",
        },
        {
          name: "AtlasRadar & AtlasNews",
          domain: "radar.atlashub.si",
          href: "https://radar.atlashub.si",
          stage: "LIVE · 3D UPGRADE",
          stageTone: "live",
          summary:
            "24/7 real-time AI, tech, and business intelligence radar connected to our audiovisual media studio.",
        },
        {
          name: "AtlasDesk Suite",
          domain: "desk.atlashub.si",
          href: "https://desk.atlashub.si",
          stage: "MATURING",
          stageTone: "sprint",
          summary:
            "Conversational operations, omnichannel CRM, and enterprise second brain in operational consolidation.",
        },
        {
          name: "AtlasBot Core",
          domain: "bot.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "LAB",
          stageTone: "lab",
          summary:
            "Enterprise agentic runtime and AI workforce teams undergoing multi-tenancy and governance validation.",
        },
      ],
    },
    investors: {
      eyebrow: "INSTITUTIONAL · INVESTORS & PARTNERS",
      title: "Building technical sovereignty in Agentic AI across Europe and Brazil.",
      subtitle:
        "We combine disciplined engineering, hybrid infrastructure (local open-source models + multi-provider routing), and owned product/community distribution.",
      pillars: [
        {
          title: "Hybrid Infrastructure & Cost Sovereignty",
          desc: "Running local open-source models on AWS alongside Virtual Key multi-provider routing eliminates single-vendor lock-in.",
        },
        {
          title: "Governance & Auditability from Day 1",
          desc: "Documented provenance, cryptographic artifact verification, and strict boundaries between research lab and production.",
        },
        {
          title: "Europe – Brazil Bridge",
          desc: "Operating across AtlasGlobal Tech LTD (London), Lisbon Hub, and AtlasHub Brasil (Goiânia) with applied AI and EdTech focus.",
        },
      ],
      ecosystemProgramsTitle: "Technology Ecosystem & Programs",
      ecosystemProgramsNote:
        "We learn from and build with the broader technology ecosystem (Google for Developers, Google Cloud, NVIDIA Developer, AWS Startups). These references identify relevant platforms and do not imply sponsorship or formal endorsement.",
      ctaTitle: "Interested in investing, partnering, or researching with us?",
      ctaSubtitle:
        "Open to angel investors, deep-tech funds, GPU/Cloud infrastructure partners, and independent researchers.",
      ctaPrimary: "Contact Leadership",
      ctaSecondary: "Explore Atlas-SI-com Org",
      locations: "London, United Kingdom · Lisbon, Portugal · Goiânia, Brazil",
      entity: "AtlasGlobal Tech LTD · AtlasHub Brasil",
    },
    footer: {
      tagline: "Superintelligence · Research · Engineering · Deployment",
      general: "General",
      developers: "Developers",
      security: "Security",
      rights: "Atlas-SI.com — Experimental Lab & Research in Agentic Generative AI.",
    },
  },
};

export function isValidLocale(value: string): value is Locale {
  return LOCALES.includes(value as Locale);
}
