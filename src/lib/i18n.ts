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
        "Pesquisa aplicada, arquitetura Atlas-Omni-Experimental e infraestrutura de inferência governada em IA Generativa Agêntica.",
    },
    nav: {
      lab: "Laboratório",
      models: "Pesquisa & Fases",
      api: "Infra API",
      ecosystem: "Ecossistema",
      investors: "Investidores",
      github: "GitHub",
    },
    hero: {
      eyebrow: "LABORATÓRIO EXPERIMENTAL · IA GENERATIVA AGÊNTICA",
      title: "O núcleo vivo da pesquisa em IA agêntica.",
      subtitle:
        "Pesquisamos, avaliamos e construímos sistemas multimodais e agentes autônomos com governança, benchmarks reprodutíveis e arquitetura de inferência unificada.",
      voiceIdleCta: "Falar com o Núcleo",
      voiceListeningCta: "Ouvindo você...",
      voiceThinkingCta: "Processando...",
      voiceSpeakingCta: "Respondendo...",
      voiceStopCta: "Encerrar voz",
      exploreCta: "Explorar a Pesquisa",
      textPromptPlaceholder: "Ou diga oi e converse livremente com o Núcleo...",
      sendLabel: "Enviar",
      voiceHint: "Demo de voz conversacional · A esfera pulsa em tempo real com a voz",
      nodeTelemetryLabel: "ATLAS-SI LAB",
      liveModeLabel: "VOICE LIVE",
      previewModeLabel: "LAB PREVIEW",
      tubeHint: "Mova o cursor para gravitar os campos luminosos",
    },
    models: {
      eyebrow: "ATLAS MODEL FAMILY · PESQUISA & PROVENIÊNCIA",
      title: "Engenharia aberta, transparência radical e validação por fases.",
      subtitle:
        "Cada linha experimental do laboratório passa por verificação criptográfica, testes reprodutíveis, governança de proveniência e critérios objetivos antes de qualquer promoção a produção.",
      omniTag: "EM AVALIAÇÃO · FASE 2/6",
      omniTitle: "Atlas-Omni-Experimental",
      omniUpstream: "Linha Multimodal · Voz, Visão & Interação em Tempo Real",
      omniSummary:
        "Nossa trilha experimental dedicada a interação multimodal de baixa latência, voz conversacional e futura operação em dispositivos edge para educação e assistência pessoal.",
      omniSpecs: [
        { label: "Ambiente de Pesquisa", value: "Infraestrutura dedicada em nuvem isolada" },
        { label: "Foco Técnico", value: "Multimodalidade leve, voz fluida e baixa latência" },
        { label: "Aplicação Alvo", value: "Interfaces de voz, agentes e futuros dispositivos edge" },
        { label: "Governança", value: "Proveniência documentada e validação por gates" },
      ],
      omniGatesTitle: "Fases de Pesquisa e Implementação",
      omniGates: [
        {
          step: "01",
          label: "Integridade de Artefatos & Runtime Isolado",
          status: "pass",
          detail: "Verificação criptográfica SHA-256 e ambiente de execução isolado da produção.",
        },
        {
          step: "02",
          label: "Saúde Operacional & Diálogo em Português",
          status: "pass",
          detail: "Endpoints de saúde, catálogo e geração conversacional validados.",
        },
        {
          step: "03",
          label: "Compreensão Visual (Vision Input)",
          status: "testing",
          detail: "Avaliação controlada de leitura de cadernos, diagramas e telas.",
        },
        {
          step: "04",
          label: "Entrada de Áudio & Escuta Natural Multilíngue",
          status: "testing",
          detail: "Precisão de compreensão falada em PT-BR, FR e EN com ruído real.",
        },
        {
          step: "05",
          label: "Áudio Nativo em Tempo Real & Streaming Bidirecional",
          status: "next",
          detail: "Evolução do gateway multimodal para sessões de voz/visão nativas.",
        },
        {
          step: "06",
          label: "Benchmarks de Escala, Concorrência & Promoção",
          status: "planned",
          detail: "Medição completa de latência e carga antes de promoção a Validated.",
        },
      ],
      coreTag: "EM PESQUISA · PRÓXIMA FRENTE",
      coreTitle: "Atlas-Core-Experimental",
      coreUpstream: "Linha de Raciocínio Profundo & Orquestração Assíncrona 24/7",
      coreSummary:
        "Arquitetura experimental voltada para raciocínio complexo, engenharia de software assistida, fábricas de conteúdo educacional e operações agênticas contínuas.",
      coreSpecs: [
        { label: "Workload Alvo", value: "Raciocínio avançado, código e pipelines 24/7" },
        { label: "Perfil Arquitetural", value: "Otimizado para eficiência em memória e throughput" },
        { label: "Estado Atual", value: "Em definição de benchmark e perfil operacional" },
        { label: "Próximo Marco", value: "Validação de produção contínua para o ecossistema" },
      ],
      provenanceTitle: "Política de Proveniência de Modelos",
      provenanceSubtitle:
        "Mantemos uma política pública de transparência classificando cada sistema do laboratório em três níveis auditáveis:",
      provenanceClasses: [
        {
          code: "UPSTREAM",
          title: "Integração Operacional",
          desc: "Modelos abertos avaliados ou servidos em infraestrutura Atlas, preservando integralmente autoria e licença originais.",
        },
        {
          code: "ATLAS-DERIVED",
          title: "Modelo Derivado",
          desc: "Adaptações com fine-tuning, destilação ou otimização documentada, incluindo base exata e direitos dos dados.",
        },
        {
          code: "ATLAS-DEVELOPED",
          title: "Desenvolvimento Original",
          desc: "Reservado exclusivamente a modelos com proveniência original de treinamento publicamente demonstrável.",
        },
      ],
    },
    api: {
      eyebrow: "ATLAS INFRASTRUCTURE API · CAMADA GOVERNADA DE INFERÊNCIA",
      title: "Uma API. Múltiplas capacidades. Governança única.",
      subtitle:
        "Interface compatível com OpenAI em api.infra.atlas-si.com que desacopla nossas aplicações de roteamento interno, com Virtual Keys, quotas e evolução contínua para multimodalidade.",
      endpointLabel: "Endpoint Base",
      copyLabel: "Copiar",
      copiedLabel: "Copiado",
      catalogTitle: "Aliases da Camada Atlas",
      tableHeaders: { alias: "Alias API", route: "Perfil de Capacidade", note: "Estado" },
      aliases: [
        {
          alias: "atlas-omni-experimental",
          route: "Interação multimodal & conversação",
          note: "Em avaliação ativa no laboratório",
        },
        {
          alias: "atlas-vision-experimental",
          route: "Compreensão visual & documentos",
          note: "Rota multimodal governada",
        },
        {
          alias: "atlas-reasoning-experimental",
          route: "Raciocínio profundo & engenharia",
          note: "Workloads complexos e análise",
        },
        {
          alias: "atlas-fast-experimental",
          route: "Respostas de baixa latência",
          note: "Interação em tempo real",
        },
        {
          alias: "atlas-auto",
          route: "Roteamento dinâmico governado",
          note: "Balanceamento por política",
        },
      ],
      docsCta: "Ver documentação técnica no GitHub",
    },
    ecosystem: {
      eyebrow: "ECOSSISTEMA APLICADO · VERDADE EDITORIAL",
      title: "Da pesquisa ao mundo real — com transparência de estágio.",
      subtitle:
        "Nossa pesquisa alimenta produtos, educação e comunidades do ecossistema AtlasHub.SI. Cada iniciativa exibe seu estágio real de maturidade.",
      projects: [
        {
          name: "Atlas-Tutor",
          domain: "tutor.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "MVP EM SPRINT",
          stageTone: "sprint",
          summary:
            "Companheiro educacional de IA com 6 especialistas pedagógicos, memória longitudinal e interface interativa para o ano letivo brasileiro.",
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
            "Monitoramento 24h de IA, tecnologia e negócios em tempo real, integrado à nossa produção audiovisual.",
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
            "Runtime agêntico corporativo e times de agentes autônomos em validação de governança e escala.",
        },
      ],
    },
    investors: {
      eyebrow: "INSTITUCIONAL · INVESTIDORES & PARCEIROS",
      title: "Construindo soberania técnica em IA Agêntica entre Europa e Brasil.",
      subtitle:
        "Unimos engenharia disciplinada, arquitetura híbrida (pesquisa própria + inferência governada) e distribuição real de produtos e comunidades.",
      pillars: [
        {
          title: "Arquitetura Híbrida e Controle Econômico",
          desc: "Roteamento inteligente por Virtual Keys com limites rígidos de custo e evolução progressiva para execução local e edge.",
        },
        {
          title: "Governança e Auditabilidade desde o Dia 1",
          desc: "Proveniência documentada, verificação criptográfica de artefatos e fronteiras claras entre laboratório e produção.",
        },
        {
          title: "Ponte Europa – Brasil",
          desc: "Operação conectando AtlasGlobal Tech LTD (Londres), Hub Lisboa e AtlasHub Brasil (Goiânia/GO) com foco em IA aplicada e EdTech.",
        },
      ],
      ecosystemProgramsTitle: "Ecossistema Tecnológico & Pesquisa",
      ecosystemProgramsNote:
        "Participamos e acompanhamos os principais programas globais de desenvolvedores, cloud e aceleração tecnológica, mantendo total independência técnica e transparência institucional.",
      ctaTitle: "Quer investir, pesquisar ou construir conosco?",
      ctaSubtitle:
        "Aberto a investidores-anjo, fundos deep-tech, parceiros de infraestrutura e pesquisadores independentes.",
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
        "Recherche appliquée, architecture Atlas-Omni-Experimental et infrastructure d'inférence gouvernée en IA Générative Agentique.",
    },
    nav: {
      lab: "Laboratoire",
      models: "Recherche & Phases",
      api: "Infra API",
      ecosystem: "Écosystème",
      investors: "Investisseurs",
      github: "GitHub",
    },
    hero: {
      eyebrow: "LABORATOIRE EXPÉRIMENTAL · IA GÉNÉRATIVE AGENTIQUE",
      title: "Le cœur vivant de la recherche en IA agentique.",
      subtitle:
        "Nous recherchons, évaluons et construisons des systèmes multimodaux et des agents autonomes avec gouvernance, benchmarks reproductibles et inférence unifiée.",
      voiceIdleCta: "Parler au Noyau",
      voiceListeningCta: "À l'écoute...",
      voiceThinkingCta: "Traitement...",
      voiceSpeakingCta: "En cours de réponse...",
      voiceStopCta: "Arrêter la voix",
      exploreCta: "Explorer la Recherche",
      textPromptPlaceholder: "Ou dites bonjour et discutez librement avec le Noyau...",
      sendLabel: "Envoyer",
      voiceHint: "Démo vocale conversationnelle · La sphère pulse en temps réel avec la voix",
      nodeTelemetryLabel: "ATLAS-SI LAB",
      liveModeLabel: "VOICE LIVE",
      previewModeLabel: "LAB PREVIEW",
      tubeHint: "Déplacez le curseur pour faire graviter les champs lumineux",
    },
    models: {
      eyebrow: "ATLAS MODEL FAMILY · RECHERCHE & PROVENANCE",
      title: "Ingénierie ouverte, transparence radicale et validation par phases.",
      subtitle:
        "Chaque piste expérimentale du laboratoire suit une vérification cryptographique, des tests reproductibles, une gouvernance de provenance et des critères objectifs avant toute mise en production.",
      omniTag: "EN ÉVALUATION · PHASE 2/6",
      omniTitle: "Atlas-Omni-Experimental",
      omniUpstream: "Piste Multimodale · Voix, Vision & Interaction Temps Réel",
      omniSummary:
        "Notre axe expérimental dédié à l'interaction multimodale basse latence, à la voix conversationnelle et aux futurs déploiements edge pour l'éducation et l'assistance personnelle.",
      omniSpecs: [
        { label: "Environnement Lab", value: "Infrastructure cloud dédiée et isolée" },
        { label: "Axe Technique", value: "Multimodalité légère, voix fluide et basse latence" },
        { label: "Cas d'Usage Cible", value: "Interfaces vocales, agents et futurs appareils edge" },
        { label: "Gouvernance", value: "Provenance documentée et validation par jalons" },
      ],
      omniGatesTitle: "Phases de Recherche et d'Implémentation",
      omniGates: [
        {
          step: "01",
          label: "Intégrité des Artefacts & Runtime Isolé",
          status: "pass",
          detail: "Vérification cryptographique SHA-256 et exécution isolée de la production.",
        },
        {
          step: "02",
          label: "Santé Opérationnelle & Dialogue Multilingue",
          status: "pass",
          detail: "Endpoints de santé, catalogue et génération conversationnelle validés.",
        },
        {
          step: "03",
          label: "Compréhension Visuelle (Vision Input)",
          status: "testing",
          detail: "Évaluation contrôlée sur cahiers, schémas et écrans.",
        },
        {
          step: "04",
          label: "Entrée Audio & Écoute Naturelle",
          status: "testing",
          detail: "Précision de compréhension orale en PT-BR, FR et EN en conditions réelles.",
        },
        {
          step: "05",
          label: "Audio Natif Temps Réel & Streaming Bidirectionnel",
          status: "next",
          detail: "Évolution de la passerelle multimodale vers des sessions voix/vision natives.",
        },
        {
          step: "06",
          label: "Benchmarks d'Échelle, Concurrence & Promotion",
          status: "planned",
          detail: "Mesure complète de latence et charge avant promotion vers Validated.",
        },
      ],
      coreTag: "EN RECHERCHE · PROCHAINE ÉTAPE",
      coreTitle: "Atlas-Core-Experimental",
      coreUpstream: "Axe Raisonnement Profond & Orchestration Asynchrone 24/7",
      coreSummary:
        "Architecture expérimentale conçue pour le raisonnement complexe, l'ingénierie logicielle assistée, la production de contenus éducatifs et les opérations agentiques continues.",
      coreSpecs: [
        { label: "Charge Cible", value: "Raisonnement avancé, code et pipelines 24/7" },
        { label: "Profil Architectural", value: "Optimisé pour l'efficacité mémoire et le débit" },
        { label: "Statut Actuel", value: "Définition des benchmarks et du profil opérationnel" },
        { label: "Prochain Jalon", value: "Validation de production continue pour l'écosystème" },
      ],
      provenanceTitle: "Politique de Provenance des Modèles",
      provenanceSubtitle:
        "Nous appliquons une transparence stricte en classant chaque système du laboratoire selon trois niveaux auditables :",
      provenanceClasses: [
        {
          code: "UPSTREAM",
          title: "Intégration Opérationnelle",
          desc: "Modèles ouverts évalués ou servis sur infrastructure Atlas, dans le strict respect de la licence d'origine.",
        },
        {
          code: "ATLAS-DERIVED",
          title: "Modèle Dérivé",
          desc: "Adaptations documentées (fine-tuning, distillation ou optimisation), incluant la base exacte et les droits des données.",
        },
        {
          code: "ATLAS-DEVELOPED",
          title: "Développement Original",
          desc: "Réservé strictement aux modèles dont la provenance d'entraînement originale est démontrable.",
        },
      ],
    },
    api: {
      eyebrow: "ATLAS INFRASTRUCTURE API · COUCHE D'INFÉRENCE GOUVERNÉE",
      title: "Une API. Plusieurs capacités. Gouvernance unique.",
      subtitle:
        "Interface compatible OpenAI sur api.infra.atlas-si.com qui découple nos applications du routage interne, avec Virtual Keys, quotas et évolution multimodale continue.",
      endpointLabel: "Endpoint de Base",
      copyLabel: "Copier",
      copiedLabel: "Copié",
      catalogTitle: "Alias de la Couche Atlas",
      tableHeaders: { alias: "Alias API", route: "Profil de Capacité", note: "Statut" },
      aliases: [
        {
          alias: "atlas-omni-experimental",
          route: "Interaction multimodale & conversation",
          note: "En évaluation active au laboratoire",
        },
        {
          alias: "atlas-vision-experimental",
          route: "Compréhension visuelle & documents",
          note: "Route multimodale gouvernée",
        },
        {
          alias: "atlas-reasoning-experimental",
          route: "Raisonnement profond & ingénierie",
          note: "Charges complexes et analyse",
        },
        {
          alias: "atlas-fast-experimental",
          route: "Réponses basse latence",
          note: "Interaction temps réel",
        },
        {
          alias: "atlas-auto",
          route: "Routage dynamique gouverné",
          note: "Équilibrage par politique",
        },
      ],
      docsCta: "Consulter la documentation sur GitHub",
    },
    ecosystem: {
      eyebrow: "ÉCOSYSTÈME APPLIQUÉ · VÉRITÉ ÉDITORIALE",
      title: "De la recherche au terrain — avec transparence sur la maturité.",
      subtitle:
        "Nos recherches alimentent les produits, l'éducation et les communautés AtlasHub.SI. Chaque projet affiche honnêtement son niveau d'avancement.",
      projects: [
        {
          name: "Atlas-Tutor",
          domain: "tutor.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "MVP EN SPRINT",
          stageTone: "sprint",
          summary:
            "Compagnon éducatif IA avec 6 spécialistes pédagogiques, mémoire longitudinale et interface interactive.",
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
            "Runtime agentique d'entreprise et équipes d'agents autonomes en validation de gouvernance.",
        },
      ],
    },
    investors: {
      eyebrow: "INSTITUTIONNEL · INVESTISSEURS & PARTENAIRES",
      title: "Bâtir une souveraineté technique en IA Agentique entre Europe et Brésil.",
      subtitle:
        "Nous associons ingénierie disciplinée, architecture hybride (recherche propre + inférence gouvernée) et distribution réelle de produits et communautés.",
      pillars: [
        {
          title: "Architecture Hybride & Maîtrise Économique",
          desc: "Routage intelligent par Virtual Keys avec plafonds stricts et évolution progressive vers l'exécution locale et edge.",
        },
        {
          title: "Gouvernance & Auditabilité dès le Jour 1",
          desc: "Provenance documentée, vérification cryptographique des artefacts et séparation stricte entre laboratoire et production.",
        },
        {
          title: "Pont Europe – Brésil",
          desc: "Opérations reliant AtlasGlobal Tech LTD (Londres), Hub Lisbonne et AtlasHub Brasil (Goiânia) autour de l'IA appliquée et l'EdTech.",
        },
      ],
      ecosystemProgramsTitle: "Écosystème Technologique & Recherche",
      ecosystemProgramsNote:
        "Nous participons et suivons les grands programmes mondiaux de développeurs, cloud et innovation, en maintenant une pleine indépendance technique et institutionnelle.",
      ctaTitle: "Investir, collaborer ou mener des recherches avec nous ?",
      ctaSubtitle:
        "Ouvert aux investisseurs, fonds deep-tech, partenaires d'infrastructure et chercheurs indépendants.",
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
        "Applied research, Atlas-Omni-Experimental architecture, and governed inference infrastructure for Agentic Generative AI.",
    },
    nav: {
      lab: "Lab",
      models: "Research & Phases",
      api: "Infra API",
      ecosystem: "Ecosystem",
      investors: "Investors",
      github: "GitHub",
    },
    hero: {
      eyebrow: "EXPERIMENTAL LAB · AGENTIC GENERATIVE AI",
      title: "The living core of agentic AI research.",
      subtitle:
        "We research, evaluate, and build multimodal systems and autonomous agents with provenance governance, reproducible benchmarks, and unified inference.",
      voiceIdleCta: "Speak to the Core",
      voiceListeningCta: "Listening...",
      voiceThinkingCta: "Thinking...",
      voiceSpeakingCta: "Speaking...",
      voiceStopCta: "End voice",
      exploreCta: "Explore Research",
      textPromptPlaceholder: "Or say hi and chat freely with the Core...",
      sendLabel: "Send",
      voiceHint: "Conversational voice demo · The particle sphere pulses live with voice",
      nodeTelemetryLabel: "ATLAS-SI LAB",
      liveModeLabel: "VOICE LIVE",
      previewModeLabel: "LAB PREVIEW",
      tubeHint: "Move cursor to gravitate the luminous fields",
    },
    models: {
      eyebrow: "ATLAS MODEL FAMILY · RESEARCH & PROVENANCE",
      title: "Open engineering, radical transparency, and phased validation.",
      subtitle:
        "Every experimental track in our lab undergoes cryptographic verification, reproducible evaluations, provenance governance, and objective gates before production promotion.",
      omniTag: "UNDER EVALUATION · PHASE 2/6",
      omniTitle: "Atlas-Omni-Experimental",
      omniUpstream: "Multimodal Track · Voice, Vision & Real-Time Interaction",
      omniSummary:
        "Our experimental research track focused on low-latency multimodal interaction, natural conversational voice, and future edge deployment for education and personal assistance.",
      omniSpecs: [
        { label: "Lab Environment", value: "Dedicated isolated cloud infrastructure" },
        { label: "Technical Focus", value: "Lightweight multimodality, fluid voice & low latency" },
        { label: "Target Use Cases", value: "Voice interfaces, agents & future edge devices" },
        { label: "Governance", value: "Documented provenance & gate-based validation" },
      ],
      omniGatesTitle: "Research & Rollout Phases",
      omniGates: [
        {
          step: "01",
          label: "Artifact Integrity & Isolated Runtime",
          status: "pass",
          detail: "SHA-256 verification and runtime isolation away from production workloads.",
        },
        {
          step: "02",
          label: "Operational Health & Multilingual Dialogue",
          status: "pass",
          detail: "Health endpoints, model catalog, and conversational text generation verified.",
        },
        {
          step: "03",
          label: "Visual Understanding (Vision Input)",
          status: "testing",
          detail: "Controlled evaluation on notebooks, diagrams, and live screens.",
        },
        {
          step: "04",
          label: "Audio Input & Natural Multilingual Listening",
          status: "testing",
          detail: "Evaluating spoken understanding accuracy in PT-BR, FR, and EN under real noise.",
        },
        {
          step: "05",
          label: "Native Real-Time Audio & Bidirectional Streaming",
          status: "next",
          detail: "Evolving our multimodal gateway toward native real-time voice/vision sessions.",
        },
        {
          step: "06",
          label: "Scale, Concurrency & Promotion Benchmarks",
          status: "planned",
          detail: "Full latency and concurrency benchmarking prior to Validated promotion.",
        },
      ],
      coreTag: "IN RESEARCH · NEXT TRACK",
      coreTitle: "Atlas-Core-Experimental",
      coreUpstream: "Deep Reasoning & 24/7 Asynchronous Orchestration Track",
      coreSummary:
        "Experimental architecture dedicated to deep reasoning, assisted software engineering, educational content factories, and continuous background agent workflows.",
      coreSpecs: [
        { label: "Target Workload", value: "Advanced reasoning, coding & 24/7 pipelines" },
        { label: "Architectural Profile", value: "Optimized for memory efficiency and throughput" },
        { label: "Current Status", value: "Benchmark sizing and operational profiling" },
        { label: "Next Milestone", value: "Continuous background production validation" },
      ],
      provenanceTitle: "Model Provenance Governance",
      provenanceSubtitle:
        "We uphold strict public transparency by classifying every lab system into three auditable tiers:",
      provenanceClasses: [
        {
          code: "UPSTREAM",
          title: "Operational Integration",
          desc: "Open models evaluated or served on Atlas infrastructure, preserving original authorship and licensing in full.",
        },
        {
          code: "ATLAS-DERIVED",
          title: "Derived Model",
          desc: "Documented adaptations via fine-tuning, distillation, or optimization, recording exact base revisions and data rights.",
        },
        {
          code: "ATLAS-DEVELOPED",
          title: "Original Development",
          desc: "Strictly reserved for models with publicly demonstrable original training provenance.",
        },
      ],
    },
    api: {
      eyebrow: "ATLAS INFRASTRUCTURE API · GOVERNED INFERENCE LAYER",
      title: "One API. Multiple capabilities. Unified governance.",
      subtitle:
        "An OpenAI-compatible interface at api.infra.atlas-si.com decoupling applications from internal routing, with Virtual Keys, quotas, and ongoing multimodal evolution.",
      endpointLabel: "Base Endpoint",
      copyLabel: "Copy",
      copiedLabel: "Copied",
      catalogTitle: "Atlas Layer Aliases",
      tableHeaders: { alias: "API Alias", route: "Capability Profile", note: "Status" },
      aliases: [
        {
          alias: "atlas-omni-experimental",
          route: "Multimodal interaction & conversation",
          note: "Active lab evaluation",
        },
        {
          alias: "atlas-vision-experimental",
          route: "Visual & document understanding",
          note: "Governed multimodal route",
        },
        {
          alias: "atlas-reasoning-experimental",
          route: "Deep reasoning & engineering",
          note: "Complex analytical workloads",
        },
        {
          alias: "atlas-fast-experimental",
          route: "Low-latency responses",
          note: "Real-time interaction",
        },
        {
          alias: "atlas-auto",
          route: "Policy-governed dynamic routing",
          note: "Automated workload balancing",
        },
      ],
      docsCta: "Read full technical docs on GitHub",
    },
    ecosystem: {
      eyebrow: "APPLIED ECOSYSTEM · EDITORIAL TRUTH",
      title: "From lab research to real products — with honest maturity labels.",
      subtitle:
        "Our research powers products, education, and communities across the AtlasHub.SI ecosystem. Every initiative states its real stage of maturity.",
      projects: [
        {
          name: "Atlas-Tutor",
          domain: "tutor.atlashub.si",
          href: "https://github.com/AtlasHub-Si",
          stage: "MVP SPRINT",
          stageTone: "sprint",
          summary:
            "AI learning companion featuring 6 specialized educational agents, longitudinal memory, and an interactive study interface.",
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
            "Enterprise agentic runtime and autonomous AI workforce teams undergoing governance validation.",
        },
      ],
    },
    investors: {
      eyebrow: "INSTITUTIONAL · INVESTORS & PARTNERS",
      title: "Building technical sovereignty in Agentic AI across Europe and Brazil.",
      subtitle:
        "We combine disciplined engineering, hybrid architecture (in-house research + governed inference), and owned product and community distribution.",
      pillars: [
        {
          title: "Hybrid Architecture & Cost Discipline",
          desc: "Virtual Key routing with strict usage caps and progressive evolution toward local and edge execution.",
        },
        {
          title: "Governance & Auditability from Day 1",
          desc: "Documented provenance, cryptographic artifact verification, and strict boundaries between lab and production.",
        },
        {
          title: "Europe – Brazil Bridge",
          desc: "Operating across AtlasGlobal Tech LTD (London), Lisbon Hub, and AtlasHub Brasil (Goiânia) with applied AI and EdTech focus.",
        },
      ],
      ecosystemProgramsTitle: "Technology Ecosystem & Research",
      ecosystemProgramsNote:
        "We engage with leading global developer, cloud, and deep-tech programs while maintaining full technical independence and institutional transparency.",
      ctaTitle: "Interested in investing, partnering, or researching with us?",
      ctaSubtitle:
        "Open to angel investors, deep-tech funds, infrastructure partners, and independent researchers.",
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
