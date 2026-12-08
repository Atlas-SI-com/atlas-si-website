import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasLiveKey = Boolean(process.env.ATLAS_API_KEY?.trim());
  const modelAlias = process.env.ATLAS_VOICE_MODEL?.trim() || "atlas-lfm3-omni-2b";

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    mode: hasLiveKey ? "live" : "preview",
    node: {
      name: "AtlasBot-AWS",
      region: "eu-north-1",
      instanceType: "m7i.2xlarge",
      vcpu: 8,
      ramGib: 30,
    },
    models: [
      {
        alias: modelAlias,
        displayName: "Atlas-Omni-2B",
        upstream: "LiquidAI/LFM3-Omni-2B",
        provenance: "UPSTREAM",
        status: "under_evaluation",
        gatesPassed: 2,
        gatesTotal: 6,
        observedRamGib: 1.53,
      },
      {
        alias: "atlas-core-35b-candidate",
        displayName: "Atlas-Core-35B",
        upstream: "Qwen4-35B (TBD)",
        provenance: "UPSTREAM",
        status: "proposed",
        gatesPassed: 0,
        gatesTotal: 6,
      },
    ],
  });
}
