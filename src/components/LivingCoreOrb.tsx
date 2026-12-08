"use client";

import { useEffect, useRef } from "react";

export type CoreVoiceState = "idle" | "listening" | "thinking" | "speaking";

interface LivingCoreOrbProps {
  state: CoreVoiceState;
  audioLevel: number;
  pulseSeq: number;
  onClick?: () => void;
}

type PieceId = "right" | "left" | "base" | "halo";

interface AtlasParticle {
  // Normalized coordinates relative to the Atlas A center (-1..1)
  bx: number;
  by: number;
  bz: number;
  piece: PieceId;
  edgeFactor: number; // 0 = interior, 1 = outer dissolving edge
  size: number;
  phase: number;
  driftSpeed: number;
  driftAngle: number;
  brightness: number;
}

// Official 3-part Atlas mark SVG geometry (viewBox 250 280 740 620)
const PATH_RIGHT =
  "M540 410 L598 307 Q624 286 652 307 L968 852 Q980 880 950 880 L818 880 Q800 880 790 864 Z";
const PATH_LEFT =
  "M512 474 Q524 456 538 474 L588 570 L402 870 Q396 880 382 880 L284 880 Q258 880 270 860 Z";
const PATH_BASE =
  "M538 752 L688 752 Q700 752 706 762 L752 864 Q758 880 740 880 L480 880 Q462 880 468 864 L518 762 Q524 752 538 752 Z";

function buildAtlasParticles(): AtlasParticle[] {
  const particles: AtlasParticle[] = [];
  const off = document.createElement("canvas");
  off.width = 1000;
  off.height = 1000;
  const octx = off.getContext("2d");
  if (!octx) return particles;

  const pRight = new Path2D(PATH_RIGHT);
  const pLeft = new Path2D(PATH_LEFT);
  const pBase = new Path2D(PATH_BASE);

  // Center of the official mark inside viewBox (250..990, 280..900)
  const cx0 = 620;
  const cy0 = 595;
  const normScale = 355;

  // Deterministic pseudo-random for crisp, consistent particle art
  let seed = 421337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const samplePiece = (
    path: Path2D,
    piece: PieceId,
    targetCount: number,
    minX: number,
    maxX: number,
    minY: number,
    maxY: number
  ) => {
    let added = 0;
    let tries = 0;
    while (added < targetCount && tries < targetCount * 22) {
      tries++;
      const x = minX + rand() * (maxX - minX);
      const y = minY + rand() * (maxY - minY);
      if (!octx.isPointInPath(path, x, y)) continue;

      // Detect if near boundary for dissolving stardust effect
      const probe = 11;
      const isInterior =
        octx.isPointInPath(path, x + probe, y) &&
        octx.isPointInPath(path, x - probe, y) &&
        octx.isPointInPath(path, x, y + probe) &&
        octx.isPointInPath(path, x, y - probe);

      const edgeFactor = isInterior ? rand() * 0.25 : 0.65 + rand() * 0.35;
      // Dissolve outward slightly on edges (reference image 2 aesthetic)
      const jitter = edgeFactor > 0.7 ? (rand() - 0.5) * 18 : 0;

      const bx = (x + jitter - cx0) / normScale;
      const by = (y + jitter - cy0) / normScale;
      const bz = (rand() - 0.5) * (isInterior ? 0.14 : 0.28);

      particles.push({
        bx,
        by,
        bz,
        piece,
        edgeFactor,
        size: isInterior ? 0.85 + rand() * 1.45 : 0.75 + rand() * 2.1,
        phase: rand() * Math.PI * 2,
        driftSpeed: 0.4 + rand() * 1.3,
        driftAngle: rand() * Math.PI * 2,
        brightness: 0.55 + rand() * 0.45,
      });
      added++;
    }
  };

  samplePiece(pRight, "right", 1850, 535, 985, 285, 890);
  samplePiece(pLeft, "left", 1250, 255, 595, 450, 890);
  samplePiece(pBase, "base", 560, 458, 765, 745, 890);

  // Ambient stardust & bokeh sparks dissolving around the Atlas A
  for (let i = 0; i < 420; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 0.45 + Math.pow(rand(), 0.75) * 0.85;
    const bx = Math.cos(angle) * dist * 1.05;
    const by = Math.sin(angle) * dist * 0.92 + 0.04;
    const bz = (rand() - 0.5) * 0.65;
    particles.push({
      bx,
      by,
      bz,
      piece: "halo",
      edgeFactor: 1,
      size: rand() > 0.88 ? 2.4 + rand() * 2.2 : 0.7 + rand() * 1.4,
      phase: rand() * Math.PI * 2,
      driftSpeed: 0.3 + rand() * 0.9,
      driftAngle: rand() * Math.PI * 2,
      brightness: 0.35 + rand() * 0.65,
    });
  }

  return particles;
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
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const particles = buildAtlasParticles();

    let rafId = 0;
    let t = 0;
    let smoothAudio = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawOrbitalArc = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      tilt: number,
      phaseOffset: number,
      energy: number,
      alphaBase: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      const startAngle = phaseOffset;
      const endAngle = phaseOffset + Math.PI * 1.45;
      const grad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      grad.addColorStop(0, "rgba(0, 140, 255, 0)");
      grad.addColorStop(0.35, `rgba(30, 200, 255, ${(alphaBase * 0.55).toFixed(3)})`);
      grad.addColorStop(0.75, `rgba(180, 240, 255, ${(alphaBase * 0.9).toFixed(3)})`);
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.2 + energy * 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
      ctx.stroke();

      // Bright energy head racing along the orbital stream
      const headAngle = endAngle - 0.12;
      const hx = Math.cos(headAngle) * rx;
      const hy = Math.sin(headAngle) * ry;
      const headGlow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 12 + energy * 12);
      headGlow.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alphaBase * 1.2).toFixed(3)})`);
      headGlow.addColorStop(0.4, `rgba(30, 210, 255, ${(alphaBase * 0.7).toFixed(3)})`);
      headGlow.addColorStop(1, "rgba(0, 100, 255, 0)");
      ctx.fillStyle = headGlow;
      ctx.beginPath();
      ctx.arc(hx, hy, 12 + energy * 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h * 0.46;
      const scaleBase = Math.min(w, h) * 0.36;

      const curState = stateRef.current;
      const targetAudio = audioRef.current;
      smoothAudio += (targetAudio - smoothAudio) * 0.2;
      pulseBoostRef.current *= 0.93;

      const speedMult =
        curState === "speaking"
          ? 2.1
          : curState === "thinking"
            ? 2.8
            : curState === "listening"
              ? 1.5
              : 0.9;

      t += reducedMotion ? 0.002 : 0.013 * speedMult;

      ctx.clearRect(0, 0, w, h);

      const heartbeat =
        Math.sin(t * 2.0) * 0.018 +
        Math.pow(Math.max(0, Math.sin(t * 1.0)), 6) * 0.03 +
        pulseBoostRef.current * 0.045;

      const voiceEnergy =
        curState === "speaking"
          ? 0.22 + smoothAudio * 0.95
          : curState === "listening"
            ? 0.14 + smoothAudio * 0.85
            : curState === "thinking"
              ? 0.32
              : 0.05;

      // 1. Deep atmospheric electric-blue nebula glow behind the Atlas A
      ctx.globalCompositeOperation = "source-over";
      const bgGlowR = scaleBase * (1.55 + voiceEnergy * 0.28);
      const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, bgGlowR);
      if (curState === "listening") {
        bgGrad.addColorStop(0, "rgba(34, 211, 238, 0.34)");
        bgGrad.addColorStop(0.4, "rgba(14, 165, 233, 0.16)");
        bgGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        bgGrad.addColorStop(0, `rgba(30, 190, 255, ${(0.24 + voiceEnergy * 0.18).toFixed(3)})`);
        bgGrad.addColorStop(0.42, `rgba(11, 75, 255, ${(0.14 + voiceEnergy * 0.1).toFixed(3)})`);
        bgGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, bgGlowR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Subtle metallic floor reflection under the Atlas A (matching reference artwork)
      const floorY = cy + scaleBase * 0.96;
      const floorGrad = ctx.createRadialGradient(
        cx,
        floorY,
        4,
        cx,
        floorY,
        scaleBase * 1.15
      );
      floorGrad.addColorStop(0, `rgba(140, 225, 255, ${(0.28 + voiceEnergy * 0.18).toFixed(3)})`);
      floorGrad.addColorStop(0.35, `rgba(22, 119, 255, ${(0.18 + voiceEnergy * 0.12).toFixed(3)})`);
      floorGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.save();
      ctx.translate(cx, floorY);
      ctx.scale(1.35, 0.22);
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.arc(0, 0, scaleBase * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Additive layer: orbital light streaks + 4,000+ Atlas-A energy particles
      ctx.globalCompositeOperation = "lighter";

      // Back orbital stream
      drawOrbitalArc(
        cx,
        cy + scaleBase * 0.04,
        scaleBase * (1.16 + voiceEnergy * 0.08),
        scaleBase * (0.48 + voiceEnergy * 0.05),
        -0.36,
        t * 0.9,
        voiceEnergy,
        0.55 + voiceEnergy * 0.3
      );

      // Gentle 3D living sway (keeps the Atlas A crystal-clear and iconic)
      const rotY = Math.sin(t * 0.55) * (0.16 + voiceEnergy * 0.08);
      const rotX = Math.cos(t * 0.42) * 0.07;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const fov = scaleBase * 4.2;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Organic breathing + speech wave ripple radiating from center
        const distFromCenter = Math.hypot(p.bx, p.by);
        const speechRipple =
          Math.sin(distFromCenter * 8.5 - t * 4.2 + p.phase * 0.3) *
          voiceEnergy *
          (p.piece === "halo" ? 0.18 : 0.045 + p.edgeFactor * 0.085);

        const edgeDrift =
          p.piece === "halo"
            ? 0.065 + voiceEnergy * 0.1
            : p.edgeFactor * (0.018 + voiceEnergy * 0.055);

        const dx =
          Math.cos(t * p.driftSpeed + p.driftAngle) * edgeDrift +
          (p.bx * speechRipple);
        const dy =
          Math.sin(t * p.driftSpeed * 0.9 + p.phase) * edgeDrift +
          (p.by * speechRipple);
        const dz =
          Math.sin(t * 1.4 + p.phase) * (0.03 + voiceEnergy * 0.12);

        const x0 = (p.bx + dx) * scaleBase * (1 + heartbeat);
        const y0 = (p.by + dy) * scaleBase * (1 + heartbeat);
        const z0 = (p.bz + dz) * scaleBase;

        // 3D rotation
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const proj = fov / (fov + z2 + scaleBase * 0.5);
        const sx = cx + x1 * proj;
        const sy = cy + y2 * proj;

        const shimmer =
          0.68 + 0.32 * Math.sin(t * 3.1 * p.driftSpeed + p.phase);
        const alpha = Math.min(
          0.95,
          p.brightness *
            shimmer *
            (p.piece === "halo" ? 0.48 + voiceEnergy * 0.3 : 0.72 + voiceEnergy * 0.25)
        );

        let fill: string;
        if (p.piece === "left") {
          // Reference left leg: luminous ice-white / silver-cyan
          fill =
            p.edgeFactor > 0.7
              ? `rgba(125, 211, 252, ${alpha.toFixed(3)})`
              : `rgba(240, 250, 255, ${alpha.toFixed(3)})`;
        } else if (p.piece === "base") {
          // Reference center trapezoid: bright white-ice core to cyan-blue
          fill =
            p.by > 0.65
              ? `rgba(165, 228, 255, ${alpha.toFixed(3)})`
              : `rgba(245, 252, 255, ${alpha.toFixed(3)})`;
        } else if (p.piece === "right") {
          // Reference right leg: glowing cyan apex transitioning to deep electric blue
          if (p.by < -0.35) {
            fill = `rgba(110, 238, 255, ${alpha.toFixed(3)})`;
          } else if (p.by < 0.25) {
            fill = `rgba(30, 192, 255, ${alpha.toFixed(3)})`;
          } else {
            fill = `rgba(24, 115, 255, ${alpha.toFixed(3)})`;
          }
        } else {
          // Ambient stardust & electric blue bokeh
          fill =
            curState === "listening" && p.phase > Math.PI
              ? `rgba(56, 235, 215, ${(alpha * 0.75).toFixed(3)})`
              : p.phase > 4.4
                ? `rgba(220, 244, 255, ${(alpha * 0.8).toFixed(3)})`
                : `rgba(30, 150, 255, ${(alpha * 0.75).toFixed(3)})`;
        }

        const r = Math.max(
          0.55,
          p.size * proj * (1 + voiceEnergy * (p.piece === "halo" ? 0.4 : 0.22))
        );
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Front orbital energy arc sweeping across the Atlas A
      drawOrbitalArc(
        cx,
        cy + scaleBase * 0.08,
        scaleBase * (1.06 + voiceEnergy * 0.1),
        scaleBase * (0.4 + voiceEnergy * 0.06),
        0.24,
        -t * 1.15 + 1.8,
        voiceEnergy,
        0.62 + voiceEnergy * 0.35
      );

      // Apex energy flare (top of the A, just like reference image 1)
      const apexX = cx + 0.01 * scaleBase;
      const apexY = cy - 0.78 * scaleBase;
      const flareR = scaleBase * (0.32 + voiceEnergy * 0.22);
      const apexGrad = ctx.createRadialGradient(
        apexX,
        apexY,
        0,
        apexX,
        apexY,
        flareR
      );
      apexGrad.addColorStop(0, `rgba(220, 252, 255, ${(0.55 + voiceEnergy * 0.35).toFixed(3)})`);
      apexGrad.addColorStop(0.35, `rgba(0, 215, 255, ${(0.28 + voiceEnergy * 0.2).toFixed(3)})`);
      apexGrad.addColorStop(1, "rgba(0, 120, 255, 0)");
      ctx.fillStyle = apexGrad;
      ctx.beginPath();
      ctx.arc(apexX, apexY, flareR, 0, Math.PI * 2);
      ctx.fill();

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Atlas-SI Living Core"
      className="group relative mx-auto flex h-[320px] w-[340px] cursor-pointer items-center justify-center focus:outline-none sm:h-[380px] sm:w-[420px] md:h-[430px] md:w-[480px]"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </button>
  );
}
