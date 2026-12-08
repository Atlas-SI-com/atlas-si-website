"use client";

import { useEffect, useRef } from "react";

interface TubesInstance {
  destroy?: () => void;
  tubes?: {
    setColors?: (colors: string[]) => void;
    setLightsColors?: (colors: string[]) => void;
  };
}

type TubesFactory = (
  canvas: HTMLCanvasElement,
  options: {
    tubes: {
      colors: string[];
      lights: {
        intensity: number;
        colors: string[];
      };
    };
  }
) => TubesInstance;

export function TubesBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let instance: TubesInstance | null = null;

    async function boot() {
      try {
        const vendorUrl = "/vendor/tubes1.min.js";
        const mod = (await import(
          /* webpackIgnore: true */ vendorUrl
        )) as { default?: TubesFactory };

        if (disposed || !canvas || typeof mod.default !== "function") return;

        instance = mod.default(canvas, {
          tubes: {
            colors: ["#00e5ff", "#6366f1", "#c026d3"],
            lights: {
              intensity: 225,
              colors: ["#00f5ff", "#818cf8", "#e879f9", "#f59e0b"],
            },
          },
        });
      } catch (err) {
        console.warn("[AtlasTubes] WebGL fallback:", err);
      }
    }

    boot();

    return () => {
      disposed = true;
      if (instance) {
        try {
          instance.destroy?.();
        } catch {
          // noop
        }
        instance = null;
      }
      if (canvas) {
        try {
          const gl =
            canvas.getContext("webgl2") || canvas.getContext("webgl");
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {
          // noop
        }
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full opacity-90"
      />
      {/* Subtle radial vignette keeping the center pitch-black and deep */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.58) 56%, rgba(0,0,0,0.92) 100%)",
        }}
      />
    </div>
  );
}
