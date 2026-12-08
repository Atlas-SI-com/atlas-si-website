"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Mic, MicOff, Send, Sparkles, Volume2 } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { LivingCoreOrb, type CoreVoiceState } from "./LivingCoreOrb";

interface HeroLivingCoreProps {
  locale: Locale;
  dict: Dictionary;
}

type ChatTurn = { role: "user" | "assistant"; content: string };

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
    length: number;
  };
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SPEECH_LANG: Record<Locale, string> = {
  "pt-br": "pt-BR",
  fr: "fr-FR",
  en: "en-US",
};

const MIC_STATUS_COPY: Record<
  Locale,
  {
    speakNow: string;
    micDenied: string;
    unsupported: string;
    noSpeech: string;
    youLabel: string;
    coreLabel: string;
  }
> = {
  "pt-br": {
    speakNow: "Microfone ativo — pode falar naturalmente...",
    micDenied:
      "Permissão de microfone bloqueada no navegador. Libere o microfone ou escreva abaixo.",
    unsupported:
      "Reconhecimento de voz não suportado neste navegador (use Chrome/Edge ou escreva abaixo).",
    noSpeech: "Não captei sua voz desta vez — tente falar um pouco mais perto.",
    youLabel: "Você",
    coreLabel: "Atlas-SI",
  },
  fr: {
    speakNow: "Micro actif — parlez naturellement...",
    micDenied:
      "Accès au micro bloqué par le navigateur. Autorisez le micro ou écrivez ci-dessous.",
    unsupported:
      "Reconnaissance vocale non prise en charge ici (utilisez Chrome/Edge ou écrivez ci-dessous).",
    noSpeech: "Je n'ai pas entendu votre voix — réessayez un peu plus près.",
    youLabel: "Vous",
    coreLabel: "Atlas-SI",
  },
  en: {
    speakNow: "Microphone live — speak naturally...",
    micDenied:
      "Microphone permission blocked by browser. Allow mic access or type below.",
    unsupported:
      "Voice recognition is not supported in this browser (use Chrome/Edge or type below).",
    noSpeech: "Didn't catch any speech — try speaking a bit closer.",
    youLabel: "You",
    coreLabel: "Atlas-SI",
  },
};

export function HeroLivingCore({ locale, dict }: HeroLivingCoreProps) {
  const [voiceState, setVoiceState] = useState<CoreVoiceState>("idle");
  const [audioLevel, setAudioLevel] = useState(0);
  const [pulseSeq, setPulseSeq] = useState(0);
  const [apiMode, setApiMode] = useState<"live" | "degraded" | "preview">("preview");
  const [inputText, setInputText] = useState("");
  const [transcript, setTranscript] = useState("");
  const [replyText, setReplyText] = useState("");
  const [statusNotice, setStatusNotice] = useState("");
  const [continuousVoice, setContinuousVoice] = useState(false);

  const historyRef = useRef<ChatTurn[]>([]);
  const continuousRef = useRef<boolean>(false);
  const latestHeardRef = useRef<string>("");
  const silenceTimerRef = useRef<number>(0);
  const hasSubmittedTurnRef = useRef<boolean>(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micMeterRafRef = useRef<number>(0);

  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const playbackUrlRef = useRef<string | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const playbackMeterRafRef = useRef<number>(0);
  const fallbackTimerRef = useRef<number>(0);
  const playbackGenRef = useRef<number>(0);

  const copy = MIC_STATUS_COPY[locale];

  useEffect(() => {
    continuousRef.current = continuousVoice;
  }, [continuousVoice]);

  // Periodic live telemetry heartbeat from AtlasBot-AWS endpoint
  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch("/api/core-pulse", { cache: "no-store" });
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          mode?: "live" | "degraded" | "preview";
        };
        if (data.mode) setApiMode(data.mode);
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

  const stopMic = useCallback(() => {
    if (silenceTimerRef.current) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = 0;
    }
    if (micMeterRafRef.current) {
      window.cancelAnimationFrame(micMeterRafRef.current);
      micMeterRafRef.current = 0;
    }
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // noop
      }
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
    if (micAudioCtxRef.current) {
      micAudioCtxRef.current.close().catch(() => {});
      micAudioCtxRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    playbackGenRef.current += 1;
    if (playbackMeterRafRef.current) {
      window.cancelAnimationFrame(playbackMeterRafRef.current);
      playbackMeterRafRef.current = 0;
    }
    if (fallbackTimerRef.current) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = 0;
    }
    if (playbackAudioRef.current) {
      const audio = playbackAudioRef.current;
      playbackAudioRef.current = null;
      // CRITICAL: detach handlers BEFORE pausing/clearing src so onerror never double-fires fallback TTS
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      try {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      } catch {
        // noop
      }
    }
    if (playbackUrlRef.current) {
      URL.revokeObjectURL(playbackUrlRef.current);
      playbackUrlRef.current = null;
    }
    if (playbackCtxRef.current) {
      playbackCtxRef.current.close().catch(() => {});
      playbackCtxRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setAudioLevel(0);
  }, []);

  const stopAll = useCallback(() => {
    continuousRef.current = false;
    setContinuousVoice(false);
    stopMic();
    stopPlayback();
    setVoiceState("idle");
  }, [stopMic, stopPlayback]);

  useEffect(() => {
    return () => {
      stopMic();
      stopPlayback();
    };
  }, [stopMic, stopPlayback]);

  const startListeningRef = useRef<() => Promise<void>>(async () => {});

  const onAfterReplyFinished = useCallback(() => {
    setAudioLevel(0);
    if (continuousRef.current) {
      window.setTimeout(() => {
        if (continuousRef.current) {
          void startListeningRef.current();
        }
      }, 320);
    } else {
      setVoiceState("idle");
    }
  }, []);

  // Fallback browser speech (preferring natural/Google voices if Neural TTS endpoint fails)
  const speakBrowserFallback = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        onAfterReplyFinished();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const targetLang = SPEECH_LANG[locale];
      utter.lang = targetLang;
      utter.rate = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = targetLang.slice(0, 2).toLowerCase();
      const preferred =
        voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith(langPrefix) &&
            /natural|neural|google|luciana|francisca|thalita|thomas|denise|ava|samantha/i.test(
              v.name
            )
        ) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (preferred) utter.voice = preferred;

      utter.onstart = () => {
        setVoiceState("speaking");
        let phase = 0;
        fallbackTimerRef.current = window.setInterval(() => {
          phase += 0.45;
          setAudioLevel(
            0.28 + Math.abs(Math.sin(phase) * Math.cos(phase * 0.67)) * 0.58
          );
        }, 70);
      };

      const finish = () => {
        if (fallbackTimerRef.current) {
          window.clearInterval(fallbackTimerRef.current);
          fallbackTimerRef.current = 0;
        }
        onAfterReplyFinished();
      };

      utter.onend = finish;
      utter.onerror = finish;
      window.speechSynthesis.speak(utter);
    },
    [locale, onAfterReplyFinished]
  );

  // Primary Neural Voice Playback with real AudioContext spectrum driving the Atlas-A Core
  const speakNeuralResponse = useCallback(
    async (text: string) => {
      stopPlayback();
      const myGen = playbackGenRef.current;
      let startedPlaying = false;

      try {
        const res = await fetch("/api/core-tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, locale }),
        });

        if (myGen !== playbackGenRef.current) return;

        if (!res.ok) {
          speakBrowserFallback(text);
          return;
        }

        const blob = await res.blob();
        if (myGen !== playbackGenRef.current) return;

        const url = URL.createObjectURL(blob);
        playbackUrlRef.current = url;

        const audio = new Audio(url);
        audio.preload = "auto";
        playbackAudioRef.current = audio;

        // Wire real audio frequency analyser so the Atlas-A particles pulse with actual speech energy
        try {
          const ctx = new AudioContext();
          playbackCtxRef.current = ctx;
          if (ctx.state === "suspended") {
            await ctx.resume();
          }
          const src = ctx.createMediaElementSource(audio);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.72;
          src.connect(analyser);
          analyser.connect(ctx.destination);

          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (
              myGen !== playbackGenRef.current ||
              !playbackAudioRef.current ||
              playbackAudioRef.current.paused
            ) {
              return;
            }
            analyser.getByteFrequencyData(dataArr);
            let sum = 0;
            const end = Math.min(48, dataArr.length);
            for (let i = 2; i < end; i++) sum += dataArr[i];
            const level = Math.min(1, sum / ((end - 2) * 145));
            setAudioLevel(level);
            playbackMeterRafRef.current = window.requestAnimationFrame(tick);
          };

          audio.onplay = () => {
            if (myGen !== playbackGenRef.current) return;
            startedPlaying = true;
            setVoiceState("speaking");
            playbackMeterRafRef.current = window.requestAnimationFrame(tick);
          };
        } catch {
          audio.onplay = () => {
            if (myGen !== playbackGenRef.current) return;
            startedPlaying = true;
            setVoiceState("speaking");
          };
        }

        const handleDone = () => {
          if (myGen !== playbackGenRef.current) return;
          stopPlayback();
          onAfterReplyFinished();
        };

        audio.onended = handleDone;
        audio.onerror = () => {
          if (myGen !== playbackGenRef.current) return;
          stopPlayback();
          // Never repeat via browser TTS if neural audio already played!
          if (!startedPlaying) {
            speakBrowserFallback(text);
          } else {
            onAfterReplyFinished();
          }
        };

        await audio.play();
      } catch {
        if (myGen !== playbackGenRef.current) return;
        if (!startedPlaying) {
          speakBrowserFallback(text);
        } else {
          onAfterReplyFinished();
        }
      }
    },
    [locale, onAfterReplyFinished, speakBrowserFallback, stopPlayback]
  );

  const sendToCore = useCallback(
    async (message: string, withSpeech = true) => {
      const cleaned = message.trim();
      if (!cleaned) return;
      stopMic();
      stopPlayback();
      setStatusNotice("");
      setTranscript(cleaned);
      setVoiceState("thinking");

      const currentHistory = historyRef.current.slice(-8);

      try {
        const res = await fetch("/api/core-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: cleaned,
            locale,
            history: currentHistory,
          }),
        });
        const data = (await res.json()) as {
          reply?: string;
          error?: string;
          mode?: "live" | "degraded" | "preview";
        };
        if (data.mode) setApiMode(data.mode);

        if (!res.ok || !data.reply) {
          setStatusNotice(
            locale === "fr"
              ? "L'inférence Atlas Infrastructure API est momentanément indisponible."
              : locale === "en"
                ? "Atlas Infrastructure API inference is temporarily unavailable."
                : "A inferência na Atlas Infrastructure API oscilou momentaneamente."
          );
          continuousRef.current = false;
          setContinuousVoice(false);
          setVoiceState("idle");
          return;
        }

        const answer = data.reply;
        setReplyText(answer);

        if (answer) {
          const nextHistory: ChatTurn[] = [
            ...currentHistory,
            { role: "user", content: cleaned },
            { role: "assistant", content: answer },
          ];
          historyRef.current = nextHistory.slice(-10);
        }

        if (withSpeech && answer) {
          await speakNeuralResponse(answer);
        } else {
          setVoiceState("idle");
        }
      } catch {
        setVoiceState("idle");
      }
    },
    [locale, speakNeuralResponse, stopMic, stopPlayback]
  );

  const startListening = useCallback(async () => {
    stopMic();
    stopPlayback();
    setStatusNotice("");
    latestHeardRef.current = "";
    hasSubmittedTurnRef.current = false;

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecCtor) {
      setStatusNotice(copy.unsupported);
      continuousRef.current = false;
      setContinuousVoice(false);
      setVoiceState("idle");
      return;
    }

    // 1. Open real microphone stream so the user sees immediate live reactivity
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new AudioContext();
      micAudioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!micStreamRef.current) return;
        analyser.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i];
        const avg = Math.min(1, sum / buf.length / 110);
        setAudioLevel(avg);
        micMeterRafRef.current = window.requestAnimationFrame(tick);
      };
      micMeterRafRef.current = window.requestAnimationFrame(tick);
    } catch {
      setStatusNotice(copy.micDenied);
      continuousRef.current = false;
      setContinuousVoice(false);
      setVoiceState("idle");
      return;
    }

    setVoiceState("listening");
    setStatusNotice(copy.speakNow);

    const rec = new RecCtor();
    rec.lang = SPEECH_LANG[locale];
    rec.interimResults = true;
    rec.continuous = true;
    recognitionRef.current = rec;

    const submitHeard = () => {
      if (hasSubmittedTurnRef.current) return;
      const textToSend = latestHeardRef.current.trim();
      if (!textToSend) return;
      hasSubmittedTurnRef.current = true;
      void sendToCore(textToSend, true);
    };

    rec.onresult = (event) => {
      let combined = "";
      let endedWithFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
        endedWithFinal = Boolean(event.results[i].isFinal);
      }
      const trimmed = combined.trim();
      if (!trimmed) return;

      latestHeardRef.current = trimmed;
      setTranscript(trimmed);
      setStatusNotice("");

      if (silenceTimerRef.current) {
        window.clearTimeout(silenceTimerRef.current);
      }
      // Natural pause detection: faster once speech is marked final, slightly longer while speaking
      silenceTimerRef.current = window.setTimeout(
        submitHeard,
        endedWithFinal ? 950 : 1650
      );
    };

    rec.onerror = (ev) => {
      const code = ev?.error || "";
      if (code === "not-allowed" || code === "service-not-allowed") {
        setStatusNotice(copy.micDenied);
        stopAll();
        return;
      }
      if (code === "no-speech") {
        setStatusNotice(copy.noSpeech);
      }
    };

    rec.onend = () => {
      if (hasSubmittedTurnRef.current) return;
      const leftover = latestHeardRef.current.trim();
      if (leftover) {
        hasSubmittedTurnRef.current = true;
        void sendToCore(leftover, true);
      } else {
        stopMic();
        setAudioLevel(0);
        setVoiceState("idle");
      }
    };

    try {
      rec.start();
    } catch {
      stopAll();
    }
  }, [copy, locale, sendToCore, stopAll, stopMic, stopPlayback]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const toggleVoiceSession = useCallback(async () => {
    if (voiceState === "listening" && latestHeardRef.current.trim()) {
      // User tapped while speaking: send what they said immediately
      hasSubmittedTurnRef.current = true;
      await sendToCore(latestHeardRef.current.trim(), true);
      return;
    }
    if (voiceState !== "idle") {
      stopAll();
      return;
    }
    continuousRef.current = true;
    setContinuousVoice(true);
    await startListening();
  }, [sendToCore, startListening, stopAll, voiceState]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputText.trim();
    if (!val) return;
    setInputText("");
    continuousRef.current = false;
    setContinuousVoice(false);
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
      className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pb-12 pt-20 text-center"
    >
      {/* Live telemetry pill */}
      <div className="mb-3 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/15 bg-black/65 px-4 py-1.5 text-[11px] font-medium tracking-[0.14em] text-zinc-300 backdrop-blur-md">
        <span className="inline-flex h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]" />
        <span>{dict.hero.nodeTelemetryLabel}</span>
        <span className="text-white/25">·</span>
        <span className="text-sky-300">ATLAS-OMNI-EXPERIMENTAL</span>
        <span className="text-white/25">·</span>
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] tracking-[0.12em] ${
            apiMode === "degraded"
              ? "bg-amber-500/20 text-amber-300"
              : "bg-white/10 text-zinc-200"
          }`}
        >
          {apiMode === "live"
            ? dict.hero.liveModeLabel
            : apiMode === "degraded"
              ? "API DEGRADED"
              : dict.hero.previewModeLabel}
        </span>
      </div>

      {/* Eyebrow & Headline */}
      <p className="mb-2 text-[11px] font-semibold tracking-[0.24em] text-sky-300/90 uppercase">
        {dict.hero.eyebrow}
      </p>
      <h1 className="max-w-3xl bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text pb-2 text-3xl leading-[1.14] font-semibold tracking-tight text-transparent sm:text-5xl">
        {dict.hero.title}
      </h1>

      {/* Centerpiece Living Atlas-A 3D Particle Core */}
      <div className="-my-4">
        <LivingCoreOrb
          state={voiceState}
          audioLevel={audioLevel}
          pulseSeq={pulseSeq}
          onClick={() => void toggleVoiceSession()}
        />
      </div>

      {/* Subtitle */}
      <p className="mb-5 max-w-xl text-sm leading-relaxed text-zinc-300/90 sm:text-[15px]">
        {dict.hero.subtitle}
      </p>

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => void toggleVoiceSession()}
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
            <span className="ml-1 text-xs opacity-75">
              · {dict.hero.voiceStopCta}
            </span>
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

      {/* Live Microphone Level Visualizer & Status Notice */}
      {(voiceState === "listening" || statusNotice) && (
        <div className="mt-4 flex flex-col items-center gap-2">
          {voiceState === "listening" && (
            <div
              className="flex h-5 items-center gap-1"
              aria-hidden="true"
            >
              {[0.4, 0.7, 1, 0.85, 0.55, 0.9, 0.5].map((mult, idx) => (
                <span
                  key={idx}
                  className="w-1 rounded-full bg-emerald-400 transition-all duration-75"
                  style={{
                    height: `${Math.max(4, Math.round((0.18 + audioLevel * mult) * 20))}px`,
                  }}
                />
              ))}
            </div>
          )}
          {statusNotice && (
            <p className="text-xs text-cyan-200/90">{statusNotice}</p>
          )}
        </div>
      )}

      {/* Text / Voice Transcript Dock */}
      <div className="mt-5 w-full max-w-xl">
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
                <span className="font-semibold text-zinc-200">
                  {copy.youLabel}:
                </span>{" "}
                {transcript}
              </p>
            )}
            {replyText && (
              <p className="text-xs leading-relaxed text-cyan-100 sm:text-sm">
                <span className="font-semibold text-cyan-300">
                  {copy.coreLabel}:
                </span>{" "}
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
