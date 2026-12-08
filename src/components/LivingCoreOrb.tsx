"use client";

import { useEffect, useRef } from "react";

export type CoreVoiceState = "idle" | "listening" | "thinking" | "speaking";

interface LivingCoreOrbProps {
  state: CoreVoiceState;
  audioLevel: number;
  pulseSeq: number;
  onClick?: () => void;
}

type PieceId = 0 | 1 | 2 | 3; // 0 = right leg (electric blue), 1 = left leg (ice white), 2 = base trapezoid, 3 = cosmic dust

// Official 3-part Atlas mark geometry (viewBox 250 280 740 620)
const PATH_RIGHT =
  "M540 410 L598 307 Q624 286 652 307 L968 852 Q980 880 950 880 L818 880 Q800 880 790 864 Z";
const PATH_LEFT =
  "M512 474 Q524 456 538 474 L588 570 L402 870 Q396 880 382 880 L284 880 Q258 880 270 860 Z";
const PATH_BASE =
  "M538 752 L688 752 Q700 752 706 762 L752 864 Q758 880 740 880 L480 880 Q462 880 468 864 L518 762 Q524 752 538 752 Z";

// Central negative-space cutout triangle so halo dust never muddies the iconic A cutout
const PATH_INNER_VOID = "M588 575 L702 742 L510 742 Z";

function createGlowSprite(
  innerColor: string,
  midColor: string,
  outerColor: string,
  size = 32
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.28, midColor);
  g.addColorStop(0.62, outerColor);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

interface SwarmBuffers {
  count: number;
  hx: Float32Array;
  hy: Float32Array;
  hz: Float32Array;
  px: Float32Array;
  py: Float32Array;
  pz: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  vz: Float32Array;
  piece: Uint8Array;
  spriteIdx: Uint8Array; // 0=white-hot, 1=ice-cyan, 2=electric-blue, 3=deep-cobalt, 4=emerald-cyan
  edge: Float32Array; // 0=crisp interior, 1=outer dissolving edge
  size: Float32Array;
  phase: Float32Array;
  speed: Float32Array;
  life: Float32Array;
  flowDirX: Float32Array;
  flowDirY: Float32Array;
}

function buildSwarm(): SwarmBuffers {
  const off = document.createElement("canvas");
  off.width = 1000;
  off.height = 1000;
  const octx = off.getContext("2d");

  const pRight = new Path2D(PATH_RIGHT);
  const pLeft = new Path2D(PATH_LEFT);
  const pBase = new Path2D(PATH_BASE);
  const pVoid = new Path2D(PATH_INNER_VOID);

  const countRight = 4000;
  const countLeft = 2800;
  const countBase = 1350;
  const countHalo = 1250;
  const total = countRight + countLeft + countBase + countHalo;

  const buf: SwarmBuffers = {
    count: total,
    hx: new Float32Array(total),
    hy: new Float32Array(total),
    hz: new Float32Array(total),
    px: new Float32Array(total),
    py: new Float32Array(total),
    pz: new Float32Array(total),
    vx: new Float32Array(total),
    vy: new Float32Array(total),
    vz: new Float32Array(total),
    piece: new Uint8Array(total),
    spriteIdx: new Uint8Array(total),
    edge: new Float32Array(total),
    size: new Float32Array(total),
    phase: new Float32Array(total),
    speed: new Float32Array(total),
    life: new Float32Array(total),
    flowDirX: new Float32Array(total),
    flowDirY: new Float32Array(total),
  };

  if (!octx) return buf;

  const cx0 = 620;
  const cy0 = 595;
  const normScale = 340;

  let seed = 884219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  let cursor = 0;

  const samplePiece = (
    path: Path2D,
    pieceId: PieceId,
    target: number,
    minX: number,
    maxX: number,
    minY: number,
    maxY: number,
    dirX: number,
    dirY: number
  ) => {
    let added = 0;
    let tries = 0;
    while (added < target && tries < target * 30) {
      tries++;
      const x = minX + rand() * (maxX - minX);
      const y = minY + rand() * (maxY - minY);
      if (!octx.isPointInPath(path, x, y)) continue;

      const d1 = 9;
      const d2 = 20;
      const inInner =
        octx.isPointInPath(path, x + d2, y) &&
        octx.isPointInPath(path, x - d2, y) &&
        octx.isPointInPath(path, x, y + d2) &&
        octx.isPointInPath(path, x, y - d2);
      const inMid =
        inInner ||
        (octx.isPointInPath(path, x + d1, y) &&
          octx.isPointInPath(path, x - d1, y) &&
          octx.isPointInPath(path, x, y + d1) &&
          octx.isPointInPath(path, x, y - d1));

      // Keep crisp high-density crystalline boundaries while preserving luminous solid feel inside
      const edgeVal = inInner
        ? rand() * 0.16
        : inMid
          ? 0.28 + rand() * 0.25
          : 0.72 + rand() * 0.28;

      // Only scatter slightly outward on the EXTERIOR edges (never into the inner void!)
      let sxRaw = x;
      let syRaw = y;
      if (edgeVal > 0.78 && rand() > 0.45) {
        const jx = (rand() - 0.5) * 18;
        const jy = (rand() - 0.5) * 18;
        if (!octx.isPointInPath(pVoid, x + jx, y + jy)) {
          sxRaw = x + jx;
          syRaw = y + jy;
        }
      }

      const bx = (sxRaw - cx0) / normScale;
      const by = (syRaw - cy0) / normScale;
      // Sleek 3D crystalline depth
      const bz = (rand() - 0.5) * (inInner ? 0.18 : 0.28);

      const idx = cursor++;
      buf.hx[idx] = bx;
      buf.hy[idx] = by;
      buf.hz[idx] = bz;
      // Magnetic entrance coalescence
      buf.px[idx] = bx + (rand() - 0.5) * 0.85;
      buf.py[idx] = by + (rand() - 0.5) * 0.85;
      buf.pz[idx] = bz + (rand() - 0.5) * 0.7;
      buf.piece[idx] = pieceId;
      buf.edge[idx] = edgeVal;
      buf.phase[idx] = rand() * Math.PI * 2;
      buf.speed[idx] = 0.6 + rand() * 1.4;
      buf.life[idx] = rand();
      buf.flowDirX[idx] = dirX;
      buf.flowDirY[idx] = dirY;

      // Faithful high-contrast color palette from the 2 reference artworks
      if (pieceId === 1) {
        // Left leg: blazing ice-white core with crisp cyan frost along outer rim
        buf.spriteIdx[idx] =
          edgeVal > 0.78 ? (rand() > 0.35 ? 1 : 2) : rand() > 0.14 ? 0 : 1;
      } else if (pieceId === 2) {
        // Center trapezoid: bright white-ice glowing core
        buf.spriteIdx[idx] =
          edgeVal > 0.8 ? 1 : rand() > 0.22 ? 0 : 1;
      } else {
        // Right leg: radiant cyan crown transitioning down to electric blue & royal cobalt
        if (by < -0.45) {
          buf.spriteIdx[idx] = rand() > 0.35 ? 1 : 0;
        } else if (by < 0.15) {
          buf.spriteIdx[idx] = rand() > 0.28 ? 1 : 2;
        } else {
          buf.spriteIdx[idx] = rand() > 0.35 ? 2 : 3;
        }
      }

      const sparkRoll = rand();
      buf.size[idx] =
        sparkRoll > 0.97
          ? 5.2 + rand() * 4.2
          : sparkRoll > 0.8
            ? 2.8 + rand() * 2.0
            : 1.5 + rand() * 1.4;

      added++;
    }
  };

  // Directional plasma flow vectors matching each leg's geometry
  samplePiece(pRight, 0, countRight, 535, 985, 285, 890, 0.52, 0.85);
  samplePiece(pLeft, 1, countLeft, 255, 595, 450, 890, 0.52, -0.85);
  samplePiece(pBase, 2, countBase, 458, 765, 745, 890, 1.0, 0.0);

  // Outer cosmic stardust & bokeh sparks (strictly outside the central cutout void)
  let haloTries = 0;
  while (cursor < total && haloTries < countHalo * 20) {
    haloTries++;
    const angle = rand() * Math.PI * 2;
    const radius = 0.58 + Math.pow(rand(), 0.75) * 0.95;
    const bx = Math.cos(angle) * radius * 1.15;
    const by = Math.sin(angle) * radius * 0.95 + 0.04;
    const sxTest = bx * normScale + cx0;
    const syTest = by * normScale + cy0;

    // Never place halo fog inside the central negative-space triangle
    if (octx.isPointInPath(pVoid, sxTest, syTest)) continue;

    const bz = (rand() - 0.5) * 0.9;
    const idx = cursor++;
    buf.hx[idx] = bx;
    buf.hy[idx] = by;
    buf.hz[idx] = bz;
    buf.px[idx] = bx;
    buf.py[idx] = by;
    buf.pz[idx] = bz;
    buf.piece[idx] = 3;
    buf.edge[idx] = 1;
    buf.phase[idx] = rand() * Math.PI * 2;
    buf.speed[idx] = 0.35 + rand() * 1.05;
    buf.life[idx] = rand();
    buf.flowDirX[idx] = 0;
    buf.flowDirY[idx] = 0;

    const rCol = rand();
    buf.spriteIdx[idx] = rCol > 0.82 ? 0 : rCol > 0.48 ? 1 : rCol > 0.2 ? 2 : 3;

    const bokehRoll = rand();
    buf.size[idx] =
      bokehRoll > 0.93
        ? 6.8 + rand() * 6.5
        : bokehRoll > 0.76
          ? 2.9 + rand() * 2.4
          : 1.1 + rand() * 1.5;
  }

  buf.count = cursor;
  return buf;
}

export function LivingCoreOrb({
  state,
  audioLevel,
  pulseSeq,
  onClick,
}: LivingCoreOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<CoreVoiceState>(state);
  const audioRef = useRef<number>(audioLevel);
  const pulseBoostRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    audioRef.current = audioLevel;
  }, [audioLevel]);

  useEffect(() => {
    if (pulseSeq > 0) {
      pulseBoostRef.current = 1;
    }
  }, [pulseSeq]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const sprites = [
      createGlowSprite(
        "rgba(255,255,255,1)",
        "rgba(240,251,255,0.92)",
        "rgba(135,220,255,0.28)",
        32
      ), // 0: brilliant ice-white
      createGlowSprite(
        "rgba(230,252,255,1)",
        "rgba(40,212,255,0.88)",
        "rgba(14,165,233,0.26)",
        32
      ), // 1: radiant cyan
      createGlowSprite(
        "rgba(165,232,255,0.96)",
        "rgba(22,132,255,0.85)",
        "rgba(11,59,255,0.24)",
        32
      ), // 2: electric azure
      createGlowSprite(
        "rgba(110,185,255,0.92)",
        "rgba(18,86,255,0.8)",
        "rgba(8,36,185,0.22)",
        32
      ), // 3: royal cobalt
      createGlowSprite(
        "rgba(235,255,250,1)",
        "rgba(45,235,210,0.88)",
        "rgba(16,185,129,0.24)",
        32
      ), // 4: listening emerald-cyan
    ];

    const swarm = buildSwarm();

    let rafId = 0;
    let t = 0;
    let smoothAudio = 0;
    let w = 520;
    let h = 420;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(280, rect.width);
      h = Math.max(260, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawEnergyOrbit = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      tilt: number,
      phase: number,
      energy: number,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      const start = phase;
      const end = phase + Math.PI * 1.35;

      const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
      g.addColorStop(0, "rgba(11, 59, 255, 0)");
      g.addColorStop(0.28, `rgba(22, 140, 255, ${(alpha * 0.5).toFixed(3)})`);
      g.addColorStop(0.75, `rgba(140, 235, 255, ${(alpha * 0.95).toFixed(3)})`);
      g.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.strokeStyle = g;
      ctx.lineWidth = 1.25 + energy * 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, start, end);
      ctx.stroke();

      const headA = end - 0.14;
      const hx = Math.cos(headA) * rx;
      const hy = Math.sin(headA) * ry;
      const rHead = 9 + energy * 12;
      ctx.globalAlpha = Math.min(1, alpha * 1.15);
      ctx.drawImage(sprites[0], hx - rHead, hy - rHead, rHead * 2, rHead * 2);

      ctx.restore();
    };

    const draw = () => {
      const cx = w * 0.5;
      const cy = h * 0.46;
      const scaleBase = Math.min(w, h) * 0.39;

      const curState = stateRef.current;
      const targetAudio = audioRef.current;
      smoothAudio += (targetAudio - smoothAudio) * 0.22;
      pulseBoostRef.current *= 0.92;

      const tempo =
        curState === "speaking"
          ? 2.25
          : curState === "thinking"
            ? 2.9
            : curState === "listening"
              ? 1.65
              : 1.05;

      t += reducedMotion ? 0.002 : 0.015 * tempo;

      ctx.clearRect(0, 0, w, h);

      const heartbeat =
        Math.sin(t * 2.1) * 0.02 +
        Math.pow(Math.max(0, Math.sin(t * 1.05)), 6) * 0.032 +
        pulseBoostRef.current * 0.055;

      const voiceEnergy =
        curState === "speaking"
          ? 0.24 + smoothAudio * 1.1
          : curState === "listening"
            ? 0.16 + smoothAudio * 0.95
            : curState === "thinking"
              ? 0.38
              : 0.06;

      // 1. Subtle deep blue aura behind the A (keeps the central void dark & dramatic)
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      const auraR = scaleBase * (1.45 + voiceEnergy * 0.28);
      const aura = ctx.createRadialGradient(cx, cy + scaleBase * 0.08, 12, cx, cy, auraR);
      aura.addColorStop(0, `rgba(18, 145, 255, ${(0.18 + voiceEnergy * 0.16).toFixed(3)})`);
      aura.addColorStop(0.45, `rgba(11, 59, 255, ${(0.1 + voiceEnergy * 0.1).toFixed(3)})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Specular metallic floor reflection directly beneath the A's base (reference images 1 & 2)
      const floorY = cy + scaleBase * 0.96;
      ctx.save();
      ctx.translate(cx, floorY);
      ctx.scale(1.5, 0.18);
      const floorG = ctx.createRadialGradient(0, 0, 4, 0, 0, scaleBase * 0.92);
      floorG.addColorStop(
        0,
        `rgba(185, 238, 255, ${(0.36 + voiceEnergy * 0.22).toFixed(3)})`
      );
      floorG.addColorStop(
        0.38,
        `rgba(22, 119, 255, ${(0.24 + voiceEnergy * 0.15).toFixed(3)})`
      );
      floorG.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = floorG;
      ctx.beginPath();
      ctx.arc(0, 0, scaleBase * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Additive luminous pass
      ctx.globalCompositeOperation = "lighter";

      // Rear orbital light stream
      drawEnergyOrbit(
        cx,
        cy + scaleBase * 0.08,
        scaleBase * (1.2 + voiceEnergy * 0.08),
        scaleBase * (0.44 + voiceEnergy * 0.05),
        -0.32,
        t * 0.95,
        voiceEnergy,
        0.52 + voiceEnergy * 0.34
      );

      // Sleek 3D perspective float (keeps all 3 official cuts razor-sharp & readable!)
      const rotY =
        Math.sin(t * 0.52) * (0.14 + voiceEnergy * 0.07) +
        (pointerRef.current.active ? pointerRef.current.x * 0.18 : 0);
      const rotX =
        Math.cos(t * 0.4) * 0.07 -
        (pointerRef.current.active ? pointerRef.current.y * 0.12 : 0);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const fov = scaleBase * 4.4;

      const ptrActive = pointerRef.current.active;
      const ptrX = pointerRef.current.x;
      const ptrY = pointerRef.current.y;

      const {
        count,
        hx,
        hy,
        hz,
        px,
        py,
        pz,
        vx,
        vy,
        vz,
        piece,
        spriteIdx,
        edge,
        size,
        phase,
        speed,
        life,
        flowDirX,
        flowDirY,
      } = swarm;

      const springK = 0.092;
      const damping = 0.82;

      for (let i = 0; i < count; i++) {
        const pId = piece[i];
        const ph = phase[i];
        const sp = speed[i];
        const ed = edge[i];

        let tx = hx[i];
        let ty = hy[i];
        let tz = hz[i];

        if (pId === 3) {
          // Outer cosmic dust swirling slowly around the A silhouette
          const orbA = t * 0.2 * sp + ph * 0.12;
          const co = Math.cos(orbA);
          const so = Math.sin(orbA);
          const rx0 = tx * co - tz * so;
          const rz0 = tx * so + tz * co;
          tx = rx0 + Math.sin(t * sp + ph) * (0.06 + voiceEnergy * 0.14);
          ty = ty + Math.cos(t * 0.8 * sp + ph) * (0.06 + voiceEnergy * 0.14);
          tz = rz0;
        } else {
          // Directional plasma current flowing ALONG each bar of the Atlas A
          const streamCycle = Math.sin(t * 2.2 * sp + ph) * (0.018 + voiceEnergy * 0.045);
          const microCurl =
            Math.sin(ty * 5.2 + t * 1.8 * sp + ph) *
            (0.007 + ed * 0.026) *
            (1 + voiceEnergy * 1.4);

          const radialDist = Math.hypot(tx, ty) + 0.001;
          const voiceWave =
            Math.sin(radialDist * 10.5 - t * 5.6 + ph * 0.2) *
            voiceEnergy *
            (0.028 + ed * 0.075);

          tx =
            tx * (1 + heartbeat + voiceWave) +
            flowDirX[i] * streamCycle +
            microCurl;
          ty =
            ty * (1 + heartbeat + voiceWave) +
            flowDirY[i] * streamCycle +
            microCurl * 0.7;
          tz =
            tz +
            Math.cos(tx * 4.5 + t * 2.0 + ph) * (0.03 + voiceEnergy * 0.13);

          // Stardust embers streaming outward from exterior borders (reference image 2)
          if (ed > 0.78) {
            let l = life[i] + 0.007 * sp * (1 + voiceEnergy);
            if (l > 1) l -= 1;
            life[i] = l;
            const drift = Math.sin(l * Math.PI) * (0.042 + voiceEnergy * 0.11);
            tx += (hx[i] / radialDist) * drift;
            ty += (hy[i] / radialDist) * drift - drift * 0.25;
          }
        }

        // Magnetic cursor repulsion ripple
        if (ptrActive) {
          const mdx = px[i] - ptrX;
          const mdy = py[i] - ptrY;
          const mdist2 = mdx * mdx + mdy * mdy;
          if (mdist2 < 0.22 && mdist2 > 0.0001) {
            const mdist = Math.sqrt(mdist2);
            const force = (0.47 - mdist) * 0.095;
            vx[i] += (mdx / mdist) * force;
            vy[i] += (mdy / mdist) * force;
            vz[i] += Math.sin(ph + t * 4) * 0.05;
          }
        }

        vx[i] = (vx[i] + (tx - px[i]) * springK) * damping;
        vy[i] = (vy[i] + (ty - py[i]) * springK) * damping;
        vz[i] = (vz[i] + (tz - pz[i]) * springK) * damping;

        px[i] += vx[i];
        py[i] += vy[i];
        pz[i] += vz[i];

        const x0 = px[i] * scaleBase;
        const y0 = py[i] * scaleBase;
        const z0 = pz[i] * scaleBase;

        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const proj = fov / (fov + z2 + scaleBase * 0.55);
        if (proj <= 0.1) continue;

        const sx = cx + x1 * proj;
        const sy = cy + y2 * proj;

        const twinkle = 0.65 + 0.35 * Math.sin(t * 4.0 * sp + ph);
        const alpha =
          twinkle *
          (pId === 3
            ? 0.44 + voiceEnergy * 0.32
            : 0.78 + voiceEnergy * 0.22);

        const sIdx =
          curState === "listening" && (i & 3) === 0 ? 4 : spriteIdx[i];
        const drawR =
          size[i] *
          proj *
          (1 + voiceEnergy * (pId === 3 ? 0.35 : 0.2));

        ctx.globalAlpha = alpha > 1 ? 1 : alpha;
        ctx.drawImage(
          sprites[sIdx],
          sx - drawR,
          sy - drawR,
          drawR * 2,
          drawR * 2
        );
      }

      // Front sweeping energy orbit wrapping the A (reference image 1)
      drawEnergyOrbit(
        cx,
        cy + scaleBase * 0.12,
        scaleBase * (1.08 + voiceEnergy * 0.09),
        scaleBase * (0.37 + voiceEnergy * 0.05),
        0.24,
        -t * 1.18 + 2.1,
        voiceEnergy,
        0.62 + voiceEnergy * 0.36
      );

      // Subtle integrated crown highlight right on the A apex (never a floating detached ball)
      const apexX = cx + 0.02 * scaleBase;
      const apexY = cy - 0.82 * scaleBase;
      const flareR = scaleBase * (0.17 + voiceEnergy * 0.12);
      ctx.globalAlpha = 0.52 + voiceEnergy * 0.35;
      ctx.drawImage(
        sprites[1],
        apexX - flareR,
        apexY - flareR,
        flareR * 2,
        flareR * 2
      );

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleBase = Math.min(rect.width, rect.height) * 0.39;
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.46;
    pointerRef.current = {
      x: (e.clientX - rect.left - cx) / scaleBase,
      y: (e.clientY - rect.top - cy) / scaleBase,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Atlas-SI Living Core"
      className="group relative mx-auto flex h-[340px] w-[360px] cursor-pointer items-center justify-center focus:outline-none sm:h-[400px] sm:w-[460px] md:h-[430px] md:w-[540px]"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </button>
  );
}
