"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Mic, MicOff, Send, Sparkles, Volume2 } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { LivingCoreOrb, type CoreVoiceState } from "./LivingCoreOrb";

interface HeroLivingCoreProps {
  locale: Locale;
  dict: Dictionary;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
      isFinal: boolean;
    };
    length: number;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SPEECH_LANG: Record<Locale, string> = {
  "pt-br": "pt-BR",
  fr: "fr-FR",
  en: "en-US",
};

export function HeroLivingCore({ locale, dict }: HeroLivingCoreProps) {
  const [voiceState, setVoiceState] = useState<CoreVoiceState>("idle");
  const [audioLevel, setAudioLevel] = useState(0);
  const [pulseSeq, setPulseSeq] = useState(0);
  const [apiMode, setApiMode] = useState<"live" | "preview">("preview");
  const [ramLabel, setRamLabel] = useState("1.53 GiB");
  const [inputText, setInputText] = useState("");
  const [transcript, setTranscript] = useState("");
  const [replyText, setReplyText] = useState("");

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const meterRafRef = useRef<number>(0);
  const speakTimerRef = useRef<number>(0);

  // Periodic live telemetry heartbeat from AtlasBot-AWS endpoint
  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch("/api/core-pulse", { cache: "no-store" });
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          mode?: "live" | "preview";
          models?: Array<{ observedRamGib?: number }>;
        };
        if (data.mode) setApiMode(data.mode);
        const ram = data.models?.[0]?.observedRamGib;
        if (typeof ram === "number") setRamLabel(`${ram.toFixed(2)} GiB`);
        setPulseSeq((n) => n + 1);
      } catch {
        // silent fallback
      }
    };
    poll();
    const id = window.setInterval(poll, 12000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, []);

  const stopAudioCapture = useCallback(() => {
    if (meterRafRef.current) {
      window.cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = 0;
    }
    if (speakTimerRef.current) {
      window.clearInterval(speakTimerRef.current);
      speakTimerRef.current = 0;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // noop
      }
      recognitionRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    return () => stopAudioCapture();
  }, [stopAudioCapture]);

  const speakResponse = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setVoiceState("idle");
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = SPEECH_LANG[locale];
      utter.rate = 1.03;
      utter.pitch = 0.98;

      utter.onstart = () => {
        setVoiceState("speaking");
        let phase = 0;
        speakTimerRef.current = window.setInterval(() => {
          phase += 0.45;
          const level =
            0.32 +
            Math.abs(Math.sin(phase) * Math.cos(phase * 0.63)) * 0.62;
          setAudioLevel(level);
        }, 70);
      };

      const finish = () => {
        if (speakTimerRef.current) {
          window.clearInterval(speakTimerRef.current);
          speakTimerRef.current = 0;
        }
        setAudioLevel(0);
        setVoiceState("idle");
      };

      utter.onend = finish;
      utter.onerror = finish;
      window.speechSynthesis.speak(utter);
    },
    [locale]
  );

  const sendToCore = useCallback(
    async (message: string, withSpeech = true) => {
      const cleaned = message.trim();
      if (!cleaned) return;
      stopAudioCapture();
      setTranscript(cleaned);
      setVoiceState("thinking");

      try {
        const res = await fetch("/api/core-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: cleaned, locale }),
        });
        const data = (await res.json()) as {
          reply?: string;
          mode?: "live" | "preview";
        };
        if (data.mode) setApiMode(data.mode);
        const answer = data.reply || "";
        setReplyText(answer);
        if (withSpeech && answer) {
          speakResponse(answer);
        } else {
          setVoiceState("idle");
        }
      } catch {
        setVoiceState("idle");
      }
    },
    [locale, speakResponse, stopAudioCapture]
  );

  const startVoiceSession = useCallback(async () => {
    if (voiceState !== "idle") {
      stopAudioCapture();
      setVoiceState("idle");
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    // Start live microphone volume meter so the particle sphere pulses with real voice
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i];
        const avg = sum / buf.length / 180;
        setAudioLevel(Math.min(1, avg));
        meterRafRef.current = window.requestAnimationFrame(tick);
      };
      meterRafRef.current = window.requestAnimationFrame(tick);
    } catch {
      // Mic denied or unavailable: still allow text interaction cleanly
    }

    if (!RecCtor) {
      // Browser without SpeechRecognition: greet vocally via Core
      const introPrompt =
        locale === "fr"
          ? "Présente brièvement Atlas-Omni-2B sur AtlasBot-AWS."
          : locale === "en"
            ? "Briefly introduce Atlas-Omni-2B on AtlasBot-AWS."
            : "Apresente brevemente o Atlas-Omni-2B rodando na AtlasBot-AWS.";
      await sendToCore(introPrompt, true);
      return;
    }

    setVoiceState("listening");
    setTranscript("");

    const rec = new RecCtor();
    rec.lang = SPEECH_LANG[locale];
    rec.interimResults = true;
    rec.continuous = false;
    recognitionRef.current = rec;

    let finalSpoken = "";

    rec.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalSpoken = combined;
        }
      }
      setTranscript(combined);
    };

    rec.onerror = () => {
      stopAudioCapture();
      setVoiceState("idle");
    };

    rec.onend = () => {
      const textToSend = finalSpoken.trim();
      if (textToSend) {
        void sendToCore(textToSend, true);
      } else {
        stopAudioCapture();
        setVoiceState("idle");
      }
    };

    rec.start();
  }, [locale, sendToCore, stopAudioCapture, voiceState]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputText.trim();
    if (!val) return;
    setInputText("");
    void sendToCore(val, true);
  };

  const voiceButtonLabel =
    voiceState === "listening"
      ? dict.hero.voiceListeningCta
      : voiceState === "thinking"
        ? dict.hero.voiceThinkingCta
        : voiceState === "speaking"
          ? dict.hero.voiceSpeakingCta
          : dict.hero.voiceIdleCta;

  return (
    <section
      id="lab"
      className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pb-16 pt-28 text-center"
    >
      {/* Live telemetry pill */}
      <div className="mb-6 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/15 bg-black/60 px-4 py-1.5 text-[11px] font-medium tracking-[0.14em] text-zinc-300 backdrop-blur-md">
        <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
        <span>{dict.hero.nodeTelemetryLabel}</span>
        <span className="text-white/25">·</span>
        <span className="text-cyan-300">ATLAS-OMNI-2B ({ramLabel})</span>
        <span className="text-white/25">·</span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] tracking-[0.12em] text-zinc-200">
          {apiMode === "live"
            ? dict.hero.liveModeLabel
            : dict.hero.previewModeLabel}
        </span>
      </div>

      {/* Eyebrow & Headline */}
      <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-cyan-300/90 uppercase">
        {dict.hero.eyebrow}
      </p>
      <h1 className="max-w-4xl bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-5xl md:text-6xl">
        {dict.hero.title}
      </h1>

      {/* Centerpiece Living Atomic Core */}
      <div className="my-2">
        <LivingCoreOrb
          state={voiceState}
          audioLevel={audioLevel}
          pulseSeq={pulseSeq}
          onClick={() => void startVoiceSession()}
        />
      </div>

      {/* Subtitle */}
      <p className="mb-7 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
        {dict.hero.subtitle}
      </p>

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => void startVoiceSession()}
          className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full px-6 py-3 text-sm font-medium transition-all ${
            voiceState === "idle"
              ? "bg-white text-black shadow-[0_0_32px_rgba(0,229,255,0.35)] hover:bg-cyan-100"
              : "border border-cyan-400/50 bg-cyan-500/20 text-cyan-100 shadow-[0_0_28px_rgba(34,211,238,0.4)] hover:bg-cyan-500/30"
          }`}
        >
          {voiceState === "idle" ? (
            <Mic className="h-4 w-4" />
          ) : voiceState === "speaking" ? (
            <Volume2 className="h-4 w-4 animate-pulse" />
          ) : (
            <MicOff className="h-4 w-4" />
          )}
          <span>{voiceButtonLabel}</span>
          {voiceState !== "idle" && (
            <span className="ml-1 text-xs opacity-75">· {dict.hero.voiceStopCta}</span>
          )}
        </button>

        <a
          href="#models"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:bg-white/10"
        >
          <span>{dict.hero.exploreCta}</span>
          <ArrowDown className="h-4 w-4" />
        </a>
      </div>

      {/* Text / Voice Transcript Dock */}
      <div className="mt-6 w-full max-w-xl">
        <form
          onSubmit={handleTextSubmit}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-4 py-2 backdrop-blur-md focus-within:border-cyan-400/50"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-cyan-400/80" />
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={dict.hero.textPromptPlaceholder}
            className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            aria-label={dict.hero.sendLabel}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-zinc-200 transition-colors hover:bg-cyan-400 hover:text-black"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>

        {(transcript || replyText) && (
          <div className="mt-3 rounded-2xl border border-cyan-400/20 bg-black/75 p-4 text-left backdrop-blur-md">
            {transcript && (
              <p className="mb-1.5 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-200">You:</span> {transcript}
              </p>
            )}
            {replyText && (
              <p className="text-xs leading-relaxed text-cyan-100 sm:text-sm">
                <span className="font-semibold text-cyan-300">Atlas-SI Core:</span>{" "}
                {replyText}
              </p>
            )}
          </div>
        )}

        <p className="mt-3 text-[11px] text-zinc-500">
          {dict.hero.voiceHint} · {dict.hero.tubeHint}
        </p>
      </div>
    </section>
  );
}
