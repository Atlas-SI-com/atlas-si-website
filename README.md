# Atlas-SI.com — Official Lab Website

**Laboratório Experimental e Pesquisa em IA Generativa Agêntica**  
`Superintelligence · Research · Engineering · Deployment`

## Features
- **Trilingual (`PT-BR` · `FR` · `EN`)** with automatic locale redirect and persistent switcher (`/pt-br`, `/fr`, `/en`).
- **Hero Living Core:** Obsidian black `#000000` canvas combining self-hosted WebGL 3D fluorescent tubes (`public/vendor/tubes1.min.js`, zero CDN) and a live 2,400-particle 3D atomic orb driven by `AtlasBot-AWS` telemetry and real-time voice audio spectrum.
- **Voice & Text Core Interface:** Server-side proxy (`/api/core-chat`) ready to connect directly to `https://api.infra.atlas-si.com/v1` (`atlas-lfm3-omni-2b`) via `ATLAS_API_KEY`, with an honest Lab Preview fallback when no key is configured.
- **Model Family & Governance:** Transparent provenance tiers (`UPSTREAM`, `ATLAS-DERIVED`, `ATLAS-DEVELOPED`), live 6-gate evaluation tracker for `Atlas-Omni-2B` (`LiquidAI/LFM3-Omni-2B`) and `Atlas-Core-35B` (`Qwen4-35B` candidate).
- **Atlas Infrastructure API & Ecosystem:** Interactive `cURL` / `Python` / `TypeScript` snippets, alias catalogue, honest ecosystem maturity cards, and Investor/Partner institutional portal.

## Local Development

```bash
npm install
npm run dev
```

## Environment Variables (Vercel)
Copy `.env.example` to `.env.local` or configure in Vercel Project Settings:
- `ATLAS_API_BASE_URL` (default `https://api.infra.atlas-si.com/v1`)
- `ATLAS_API_KEY` (Virtual Key from `console.infra.atlas-si.com` — server-side only)
- `ATLAS_VOICE_MODEL` (default `atlas-lfm3-omni-2b`)
