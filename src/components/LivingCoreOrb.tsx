"use client";

import { useEffect, useRef } from "react";

export type CoreVoiceState = "idle" | "listening" | "thinking" | "speaking";

interface LivingCoreOrbProps {
  state: CoreVoiceState;
  audioLevel: number;
  pulseSeq: number;
  onClick?: () => void;
}

interface Particle {
  phi: number;
  theta: number;
  baseR: number;
  speed: number;
  phase: number;
  size: number;
  hueMix: number;
}

const PARTICLE_COUNT = 2400;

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

    // Golden-angle Fibonacci sphere distribution with subtle multi-shell depth
    const particles: Particle[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const y = 1 - (i / (PARTICLE_COUNT - 1)) * 2;
      const phi = Math.acos(Math.max(-1, Math.min(1, y)));
      const theta = goldenAngle * i;
      const shell = i % 7 === 0 ? 0.62 + (i % 5) * 0.06 : 0.94 + (i % 9) * 0.015;
      particles.push({
        phi,
        theta,
        baseR: shell,
        speed: 0.45 + (i % 13) * 0.04,
        phase: (i * 0.17) % (Math.PI * 2),
        size: i % 11 === 0 ? 1.85 : 0.9 + (i % 4) * 0.25,
        hueMix: (i % 100) / 100,
      });
    }

    let rafId = 0;
    let t = 0;
    let smoothAudio = 0;
    let sizePx = 360;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      sizePx = Math.max(240, Math.min(rect.width, rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;

      const curState = stateRef.current;
      const targetAudio = audioRef.current;
      smoothAudio += (targetAudio - smoothAudio) * 0.16;
      pulseBoostRef.current *= 0.93;

      const speedMult =
        curState === "speaking"
          ? 2.2
          : curState === "thinking"
            ? 2.8
            : curState === "listening"
              ? 1.5
              : 0.85;

      t += reducedMotion ? 0.002 : 0.012 * speedMult;

      ctx.clearRect(0, 0, w, h);

      // Ambient inner core glow
      const baseRadius = sizePx * 0.34;
      const heartbeat =
        Math.sin(t * 2.1) * 0.03 +
        Math.pow(Math.max(0, Math.sin(t * 1.05)), 6) * 0.045 +
        pulseBoostRef.current * 0.06;

      const voiceAmp =
        curState === "speaking"
          ? 0.14 + smoothAudio * 0.26
          : curState === "listening"
            ? 0.06 + smoothAudio * 0.22
            : curState === "thinking"
              ? 0.11
              : 0.03;

      const glowR = baseRadius * (1.28 + heartbeat + voiceAmp * 0.65);
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowR);

      if (curState === "listening") {
        grad.addColorStop(0, "rgba(34, 211, 238, 0.38)");
        grad.addColorStop(0.45, "rgba(16, 185, 129, 0.16)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (curState === "speaking") {
        grad.addColorStop(0, "rgba(56, 189, 248, 0.45)");
        grad.addColorStop(0.42, "rgba(168, 85, 247, 0.22)");
        grad.addColorStop(0.75, "rgba(245, 158, 11, 0.09)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (curState === "thinking") {
        grad.addColorStop(0, "rgba(129, 140, 248, 0.42)");
        grad.addColorStop(0.5, "rgba(232, 121, 249, 0.18)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        grad.addColorStop(0, "rgba(0, 229, 255, 0.28)");
        grad.addColorStop(0.45, "rgba(99, 102, 241, 0.14)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Additive 3D particle cloud
      ctx.globalCompositeOperation = "lighter";

      const rotY = t * 0.45;
      const rotX = Math.sin(t * 0.31) * 0.38;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const fov = sizePx * 1.45;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Organic 3D harmonic wave displacement (atomic breathing + voice ripple)
        const wave1 = Math.sin(p.phi * 5 + t * 2.2 * p.speed + p.phase);
        const wave2 = Math.cos(p.theta * 3 - t * 1.7 + p.phi * 4);
        const displacement =
          (wave1 * 0.55 + wave2 * 0.45) * (0.045 + voiceAmp * 0.72);

        const r =
          baseRadius *
          p.baseR *
          (1 + heartbeat + displacement);

        const sinPhi = Math.sin(p.phi);
        const x0 = r * sinPhi * Math.cos(p.theta);
        const y0 = r * Math.cos(p.phi);
        const z0 = r * sinPhi * Math.sin(p.theta);

        // Rotate Y then X
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const scale = fov / (fov + z2 + baseRadius * 0.8);
        const sx = cx + x1 * scale;
        const sy = cy + y2 * scale;

        const depthNorm = Math.max(0, Math.min(1, (z2 + baseRadius) / (baseRadius * 2)));
        const alpha = (0.14 + depthNorm * 0.78) * (0.85 + smoothAudio * 0.35);

        let color: string;
        if (curState === "listening") {
          color =
            p.hueMix > 0.65
              ? `rgba(52, 211, 153, ${alpha.toFixed(3)})`
              : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
        } else if (curState === "speaking") {
          color =
            p.hueMix > 0.78
              ? `rgba(251, 191, 36, ${alpha.toFixed(3)})`
              : p.hueMix > 0.42
                ? `rgba(192, 132, 252, ${alpha.toFixed(3)})`
                : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
        } else if (curState === "thinking") {
          color =
            p.hueMix > 0.5
              ? `rgba(167, 139, 250, ${alpha.toFixed(3)})`
              : `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
        } else {
          color =
            p.hueMix > 0.84
              ? `rgba(245, 158, 11, ${(alpha * 0.85).toFixed(3)})`
              : p.hueMix > 0.48
                ? `rgba(129, 140, 248, ${alpha.toFixed(3)})`
                : `rgba(0, 229, 255, ${alpha.toFixed(3)})`;
        }

        const radiusPt = Math.max(0.55, p.size * scale * (1 + smoothAudio * 0.45));
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx, sy, radiusPt, 0, Math.PI * 2);
        ctx.fill();
      }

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
      className="group relative mx-auto flex h-[300px] w-[300px] cursor-pointer items-center justify-center rounded-full focus:outline-none sm:h-[360px] sm:w-[360px] md:h-[400px] md:w-[400px]"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
      />
      {/* Subtle orbital ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full border border-cyan-400/15 transition-all duration-500 group-hover:border-cyan-300/35"
      />
    </button>
  );
}
