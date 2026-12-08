import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasVoiceProvider = Boolean(
    process.env.GROQ_API_KEY?.trim() ||
      process.env.GEMINI_API_KEY?.trim() ||
      process.env.XAI_API_KEY?.trim() ||
      process.env.ATLAS_API_KEY?.trim()
  );

  return NextResponse.json({
    ok: hasVoiceProvider,
    timestamp: new Date().toISOString(),
    mode: hasVoiceProvider ? "live" : "preview",
    node: {
      name: "Atlas-SI Lab",
      region: "EU · BR",
    },
    models: [
      {
        alias: "atlas-omni-experimental",
        displayName: "Atlas-Omni-Experimental",
        status: "under_evaluation",
        gatesPassed: 2,
        gatesTotal: 6,
      },
      {
        alias: "atlas-core-experimental",
        displayName: "Atlas-Core-Experimental",
        status: "proposed",
        gatesPassed: 0,
        gatesTotal: 6,
      },
    ],
  });
}
