import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface CachedProbe {
  checkedAt: number;
  reachable: boolean;
  latencyMs: number | null;
  httpStatus: number | null;
}

let cachedProbe: CachedProbe | null = null;
const PROBE_TTL_MS = 30_000;

async function probeGateway(
  baseUrl: string,
  apiKey: string
): Promise<CachedProbe> {
  const now = Date.now();
  if (cachedProbe && now - cachedProbe.checkedAt < PROBE_TTL_MS) {
    return cachedProbe;
  }

  const startedAt = Date.now();
  try {
    const res = await fetch(`${baseUrl}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });

    cachedProbe = {
      checkedAt: Date.now(),
      reachable: res.ok,
      latencyMs: Date.now() - startedAt,
      httpStatus: res.status,
    };
  } catch {
    cachedProbe = {
      checkedAt: Date.now(),
      reachable: false,
      latencyMs: Date.now() - startedAt,
      httpStatus: null,
    };
  }

  return cachedProbe;
}

export async function GET() {
  const apiKey = process.env.ATLAS_API_KEY?.trim();
  const baseUrl = (
    process.env.ATLAS_API_BASE_URL?.trim() ||
    "https://api.infra.atlas-si.com/v1"
  ).replace(/\/$/, "");
  const modelAlias =
    process.env.ATLAS_VOICE_MODEL?.trim() || "atlas-lfm3-omni-2b";

  let mode: "live" | "degraded" | "preview" = "preview";
  let gatewayLatencyMs: number | null = null;
  let gatewayStatus: number | null = null;

  if (apiKey) {
    const probe = await probeGateway(baseUrl, apiKey);
    mode = probe.reachable ? "live" : "degraded";
    gatewayLatencyMs = probe.latencyMs;
    gatewayStatus = probe.httpStatus;
  }

  return NextResponse.json({
    ok: mode !== "degraded",
    timestamp: new Date().toISOString(),
    mode,
    gateway: {
      verified: mode === "live",
      latencyMs: gatewayLatencyMs,
      httpStatus: gatewayStatus,
    },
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
