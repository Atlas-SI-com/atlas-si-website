"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MicOff, Play, SlidersHorizontal, Square, X } from "lucide-react";
import { TubesBackground } from "./TubesBackground";
import { LivingCoreOrb, type CoreVoiceState } from "./LivingCoreOrb";
import type { Locale } from "@/lib/i18n";

type AspectRatioMode = "full" | "16x9" | "9x16" | "4x5" | "1x1";

interface StudioStageProps {
  initialSay?: string;
  initialLang?: Locale;
  initialRatio?: AspectRatioMode;
  initialTubes?: boolean;
}

export function StudioStage({
  initialSay = "",
  initialLang = "pt-br",
  initialRatio = "full",
  initialTubes = true,
}: StudioStageProps) {
  const [voiceState, setVoiceState] = useState<CoreVoiceState>("idle");
  const [audioLevel, setAudioLevel] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scriptText, setScriptText] = useState(initialSay);
  const [locale, setLocale] = useState<Locale>(initialLang);
  const [ratio, setRatio] = useState<AspectRatioMode>(initialRatio);
  const [showTubes, setShowTubes] = useState(initialTubes);
  const [delaySec, setDelaySec] = useState<0 | 2 | 3>(0);
  const [micLive, setMicLive] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const delayTimerRef = useRef<number>(0);
  const genRef = useRef<number>(0);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number>(0);

  const stopPlayback = useCallback(() => {
    genRef.current += 1;
    if (delayTimerRef.current) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = 0;
    }
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (audioRef.current) {
      const a = audioRef.current;
      audioRef.current = null;
      a.onplay = null;
      a.onended = null;
      a.onerror = null;
      try {
        a.pause();
        a.removeAttribute("src");
        a.load();
      } catch {
        // noop
      }
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevel(0);
    setVoiceState("idle");
  }, []);

  const stopMic = useCallback(() => {
    if (micRafRef.current) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = 0;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicLive(false);
    setAudioLevel(0);
    setVoiceState("idle");
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
      stopMic();
    };
  }, [stopPlayback, stopMic]);

  const speakExactText = useCallback(
    async (textToSpeak: string, lang: Locale, waitSec: number) => {
      const cleaned = textToSpeak.trim();
      if (!cleaned) return;
      stopMic();
      stopPlayback();
      // Hide control drawer immediately so screen is 100% pure text-free stage!
      setDrawerOpen(false);

      const myGen = genRef.current;

      const run = async () => {
        if (myGen !== genRef.current) return;
        setVoiceState("thinking");
        try {
          const res = await fetch("/api/core-tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: cleaned, locale: lang }),
          });
          if (!res.ok || myGen !== genRef.current) {
            setVoiceState("idle");
            return;
          }
          const blob = await res.blob();
          if (myGen !== genRef.current) return;

          const url = URL.createObjectURL(blob);
          audioUrlRef.current = url;
          const audio = new Audio(url);
          audio.preload = "auto";
          audioRef.current = audio;

          try {
            const ctx = new AudioContext();
            audioCtxRef.current = ctx;
            if (ctx.state === "suspended") await ctx.resume();
            const src = ctx.createMediaElementSource(audio);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.72;
            src.connect(analyser);
            analyser.connect(ctx.destination);

            const dataArr = new Uint8Array(analyser.frequencyBinCount);
            const tick = () => {
              if (
                myGen !== genRef.current ||
                !audioRef.current ||
                audioRef.current.paused
              ) {
                return;
              }
              analyser.getByteFrequencyData(dataArr);
              let sum = 0;
              const end = Math.min(48, dataArr.length);
              for (let i = 2; i < end; i++) sum += dataArr[i];
              setAudioLevel(Math.min(1, sum / ((end - 2) * 140)));
              rafRef.current = window.requestAnimationFrame(tick);
            };

            audio.onplay = () => {
              if (myGen !== genRef.current) return;
              setVoiceState("speaking");
              rafRef.current = window.requestAnimationFrame(tick);
            };
          } catch {
            audio.onplay = () => {
              if (myGen !== genRef.current) return;
              setVoiceState("speaking");
            };
          }

          audio.onended = () => {
            if (myGen !== genRef.current) return;
            stopPlayback();
          };
          audio.onerror = () => {
            if (myGen !== genRef.current) return;
            stopPlayback();
          };

          await audio.play();
        } catch {
          if (myGen === genRef.current) stopPlayback();
        }
      };

      if (waitSec > 0) {
        delayTimerRef.current = window.setTimeout(() => {
          void run();
        }, waitSec * 1000);
      } else {
        await run();
      }
    },
    [stopMic, stopPlayback]
  );

  const toggleMicReactive = useCallback(async () => {
    if (micLive) {
      stopMic();
      return;
    }
    stopPlayback();
    setDrawerOpen(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new AudioContext();
      micCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      setMicLive(true);
      setVoiceState("listening");

      const tick = () => {
        if (!micStreamRef.current) return;
        analyser.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 2; i < 48; i++) sum += buf[i];
        setAudioLevel(Math.min(1, sum / (46 * 125)));
        micRafRef.current = window.requestAnimationFrame(tick);
      };
      micRafRef.current = window.requestAnimationFrame(tick);
    } catch {
      stopMic();
    }
  }, [micLive, stopMic, stopPlayback]);

  // Keyboard shortcuts for hands-free clean broadcast control:
  // C = open/close controls | M = live mic reactivity | Escape = stop all & hide controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") {
        if (e.key === "Escape") setDrawerOpen(false);
        return;
      }
      if (e.key.toLowerCase() === "c") {
        setDrawerOpen((v) => !v);
      } else if (e.key.toLowerCase() === "m") {
        void toggleMicReactive();
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
        stopPlayback();
        stopMic();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stopMic, stopPlayback, toggleMicReactive]);

  const handleOrbClick = () => {
    if (voiceState === "speaking") {
      stopPlayback();
      return;
    }
    if (scriptText.trim()) {
      void speakExactText(scriptText, locale, 0);
    } else {
      setDrawerOpen(true);
    }
  };

  const ratioBoxStyle: React.CSSProperties =
    ratio === "16x9"
      ? { width: "min(100vw, calc(100vh * 16 / 9))", height: "min(100vh, calc(100vw * 9 / 16))" }
      : ratio === "9x16"
        ? { width: "min(100vw, calc(100vh * 9 / 16))", height: "min(100vh, calc(100vw * 16 / 9))" }
        : ratio === "4x5"
          ? { width: "min(100vw, calc(100vh * 4 / 5))", height: "min(100vh, calc(100vw * 5 / 4))" }
          : ratio === "1x1"
            ? { width: "min(100vw, 100vh)", height: "min(100vw, 100vh)" }
            : { width: "100vw", height: "100vh" };

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
      <div
        style={ratioBoxStyle}
        className="relative flex items-center justify-center overflow-hidden bg-black"
      >
        {showTubes && <TubesBackground />}

        {/* Subtle obsidian micro-grain texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] opacity-[0.08] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* Pure text-free Atlas-A 9,400-particle Living Core */}
        <div className="relative z-10 flex scale-110 items-center justify-center sm:scale-125">
          <LivingCoreOrb
            state={voiceState}
            audioLevel={audioLevel}
            pulseSeq={0}
            onClick={handleOrbClick}
          />
        </div>
      </div>

      {/* Ultra-discreet corner trigger (invisible until hovered — zero clutter in recordings!) */}
      {!drawerOpen && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          title="Studio Controls (C)"
          aria-label="Open Studio Controls"
          className="fixed right-4 bottom-4 z-40 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-black/40 text-zinc-400 opacity-0 backdrop-blur-md transition-opacity duration-300 hover:opacity-100 hover:text-white focus:opacity-100"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      )}

      {/* Hidden Director / Teleprompter Panel (Press C to toggle, auto-hides when speaking!) */}
      {drawerOpen && (
        <div className="fixed inset-x-4 bottom-5 z-50 mx-auto max-w-xl rounded-2xl border border-white/15 bg-black/88 p-5 text-white shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-[0.18em] text-sky-300 uppercase">
              Atlas Studio · Fala Direta (Atalho: C)
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="cursor-pointer rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <textarea
            rows={3}
            value={scriptText}
            onChange={(e) => setScriptText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void speakExactText(scriptText, locale, delaySec);
              }
            }}
            placeholder="Escreva exatamente o que quer que o Atlas fale (o painel some automaticamente ao iniciar)..."
            className="w-full resize-none rounded-xl border border-white/15 bg-zinc-950/90 p-3 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400/60 focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            {/* Language + Ratio + Tubes + Delay */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(["pt-br", "fr", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 font-medium uppercase ${
                    locale === l
                      ? "bg-sky-400 text-black"
                      : "bg-white/10 text-zinc-300 hover:bg-white/20"
                  }`}
                >
                  {l}
                </button>
              ))}

              <span className="mx-1 text-white/20">|</span>

              {(["full", "16x9", "9x16", "4x5", "1x1"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRatio(r)}
                  className={`cursor-pointer rounded-full px-2 py-1 font-mono text-[11px] ${
                    ratio === r
                      ? "bg-white text-black"
                      : "bg-white/10 text-zinc-300 hover:bg-white/20"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowTubes((v) => !v)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] ${
                  showTubes
                    ? "bg-sky-500/25 text-sky-200"
                    : "bg-white/10 text-zinc-400"
                }`}
              >
                Tubos: {showTubes ? "ON" : "OFF"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setDelaySec((d) => (d === 0 ? 2 : d === 2 ? 3 : 0))
                }
                className="cursor-pointer rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white/20"
              >
                Delay: {delaySec}s
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void toggleMicReactive()}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium ${
                micLive
                  ? "bg-emerald-500/25 text-emerald-200"
                  : "border border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10"
              }`}
            >
              {micLive ? (
                <MicOff className="h-3.5 w-3.5" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
              <span>{micLive ? "Parar Microfone (M)" : "Pulsar com minha voz (M)"}</span>
            </button>

            <div className="flex items-center gap-2">
              {voiceState !== "idle" && (
                <button
                  type="button"
                  onClick={stopPlayback}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs text-zinc-200 hover:bg-white/10"
                >
                  <Square className="h-3 w-3" />
                  Parar
                </button>
              )}

              <button
                type="button"
                onClick={() => void speakExactText(scriptText, locale, delaySec)}
                disabled={!scriptText.trim()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black shadow-[0_0_24px_rgba(30,200,255,0.4)] hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Falar agora (oculta painel)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
