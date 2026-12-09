"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  Film,
  Loader2,
  Mic,
  MicOff,
  Play,
  SlidersHorizontal,
  Square,
  Video,
  X,
} from "lucide-react";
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

interface TimelineCue {
  timeSec: number;
  text: string;
  style?: string;
}

const DEFAULT_50S_SCRIPT = `3 | Olá. Eu sou a Atlas-Omni. | calm, intriguing, welcoming presence
7 | Experimental e compacta. Texto, áudio em tempo real e visão. | clear, confident, modern tech cadence
11 | E estou em avaliação no Atlas S I ponto com... | building subtle anticipation
14 | O núcleo vivo da pesquisa em IA agêntica... SOU EU! | dramatic brief pause before SOU EU, then vibrant proud energy
18 | Aqui, tudo é avaliado por fases. Nada avança sem provas. | poised, authoritative, trustworthy
22 | O meu laboratório fica em Goiás, a capital brasileira da IA. | warm pride, natural Brazilian cadence
26 | Quem me guia é Sérgio Monteiro, português instalado no Brasil. | respectful, warm, human storytelling tone
30 | Mas há mais. O próximo passo chama-se Atlas Core trinta e cinco B. | intriguing shift, cinematic depth
34 | Um modelo de trinta e cinco bilhões de parâmetros, ainda em fase experimental. | calm, technical confidence
39 | A versão de código já está em pré-configuração. E a previsão é dois mil e vinte e sete. | steady forward-looking vision
44 | Em preparação para o setor industrial. Direto no local, sem APIs externas, para fluxos pesados de automação. | strong, grounded, inspiring finale`;

function parseTimelineScript(raw: string): TimelineCue[] {
  const lines = raw.split(/\r?\n/);
  const cues: TimelineCue[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const parts = trimmed.split("|").map((p) => p.trim());
    if (parts.length < 2) continue;
    const sec = parseFloat(parts[0].replace(",", "."));
    const text = parts[1];
    const style = parts[2] || undefined;
    if (!Number.isNaN(sec) && sec >= 0 && text) {
      cues.push({ timeSec: sec, text, style });
    }
  }
  return cues.sort((a, b) => a.timeSec - b.timeSec);
}

// Encode Float32 PCM AudioBuffer into a standard 16-bit WAV Blob for video editors
function encodeWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const dataLength = samples.length * 2;
  const arrayBuffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

interface PreparedCue extends TimelineCue {
  audioBytes: ArrayBuffer;
  durationSec: number;
  scheduledAtSec: number;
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
  const [tab, setTab] = useState<"single" | "timeline">("timeline");

  const [scriptText, setScriptText] = useState(initialSay);
  const [timelineText, setTimelineText] = useState(DEFAULT_50S_SCRIPT);
  const [locale, setLocale] = useState<Locale>(initialLang);
  const [ratio, setRatio] = useState<AspectRatioMode>(initialRatio);
  const [showTubes, setShowTubes] = useState(initialTubes);
  const [delaySec, setDelaySec] = useState<0 | 2 | 3>(0);
  const [micLive, setMicLive] = useState(false);

  // Timeline preparation & playback state
  const [preparing, setPreparing] = useState(false);
  const [prepProgress, setPrepProgress] = useState("");
  const [preparedCues, setPreparedCues] = useState<PreparedCue[]>([]);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const [coreVisualPhase, setCoreVisualPhase] = useState<
    "hidden" | "part1" | "part2" | "part3"
  >("part1");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const delayTimerRef = useRef<number>(0);
  const timelineTimersRef = useRef<number[]>([]);
  const timelineSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const captureStreamRef = useRef<MediaStream | null>(null);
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
    for (const id of timelineTimersRef.current) {
      window.clearTimeout(id);
    }
    timelineTimersRef.current = [];

    for (const src of timelineSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // noop
      }
    }
    timelineSourcesRef.current = [];

    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // noop
      }
    }
    recorderRef.current = null;
    if (captureStreamRef.current) {
      captureStreamRef.current.getTracks().forEach((tr) => tr.stop());
      captureStreamRef.current = null;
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
    setTimelinePlaying(false);
    setCoreVisualPhase("part1");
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

  // Single-sentence TTS playback
  const speakExactText = useCallback(
    async (textToSpeak: string, lang: Locale, waitSec: number) => {
      const cleaned = textToSpeak.trim();
      if (!cleaned) return;
      stopMic();
      stopPlayback();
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
        delayTimerRef.current = window.setTimeout(() => void run(), waitSec * 1000);
      } else {
        await run();
      }
    },
    [stopMic, stopPlayback]
  );

  // Pre-synthesize all cues into memory so playback has 0ms network jitter!
  const prepareTimelineAudios = useCallback(async () => {
    const cues = parseTimelineScript(timelineText);
    if (cues.length === 0) return;
    stopPlayback();
    setPreparing(true);
    setPreparedCues([]);

    const decodeCtx = new AudioContext();
    const ready: PreparedCue[] = [];
    let prevEndSec = 0;

    try {
      for (let i = 0; i < cues.length; i++) {
        const cue = cues[i];
        setPrepProgress(`Gerando voz ${i + 1}/${cues.length}...`);
        const res = await fetch("/api/core-tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: cue.text,
            locale,
            style: cue.style,
          }),
        });
        if (!res.ok) continue;
        const rawBytes = await res.arrayBuffer();
        const decoded = await decodeCtx.decodeAudioData(rawBytes.slice(0));
        // Respect requested timestamp while guaranteeing phrases NEVER overlap!
        const scheduledAtSec = Math.max(cue.timeSec, prevEndSec + 0.25);
        prevEndSec = scheduledAtSec + decoded.duration;
        ready.push({
          ...cue,
          audioBytes: rawBytes,
          durationSec: decoded.duration,
          scheduledAtSec,
        });
      }
      setPreparedCues(ready);
      const totalDur = Math.ceil(prevEndSec + 1.5);
      setPrepProgress(
        `Pronto! ${ready.length}/${cues.length} falas em RAM (~${totalDur}s total)`
      );
    } finally {
      decodeCtx.close().catch(() => {});
      setPreparing(false);
    }
  }, [locale, stopPlayback, timelineText]);

  // Run the full 50s choreographed timeline with zero text on screen (optionally recording Tab Video + Clean Audio to MP4/WebM!)
  const playPreparedTimeline = useCallback(
    async (recordVideo = false) => {
      if (preparedCues.length === 0) return;
      stopMic();
      stopPlayback();

      let tabStream: MediaStream | null = null;
      if (recordVideo) {
        try {
          tabStream = await navigator.mediaDevices.getDisplayMedia({
            video: { frameRate: 60 },
            audio: false,
            preferCurrentTab: true,
          } as DisplayMediaStreamOptions);
          captureStreamRef.current = tabStream;
        } catch {
          return; // User cancelled tab capture prompt
        }
      }

      setDrawerOpen(false);
      setTimelinePlaying(true);

      const myGen = genRef.current;

      const startNow = async () => {
        if (myGen !== genRef.current) return;
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        if (ctx.state === "suspended") await ctx.resume();

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        analyser.connect(ctx.destination);

        // If recording video, also route clean WebAudio master directly into MediaRecorder!
        let recDest: MediaStreamAudioDestinationNode | null = null;
        if (recordVideo && tabStream) {
          recDest = ctx.createMediaStreamDestination();
          analyser.connect(recDest);

          const combined = new MediaStream([
            ...tabStream.getVideoTracks(),
            ...recDest.stream.getAudioTracks(),
          ]);

          const mimeCandidates = [
            "video/mp4;codecs=avc1,mp4a.40.2",
            "video/mp4",
            "video/webm;codecs=vp9,opus",
            "video/webm",
          ];
          const chosenMime =
            mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
          const ext = chosenMime.includes("mp4") ? "mp4" : "webm";

          const rec = new MediaRecorder(
            combined,
            chosenMime
              ? { mimeType: chosenMime, videoBitsPerSecond: 14_000_000 }
              : { videoBitsPerSecond: 14_000_000 }
          );
          const chunks: BlobPart[] = [];
          rec.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunks.push(ev.data);
          };
          rec.onstop = () => {
            const blob = new Blob(chunks, {
              type: chosenMime || "video/webm",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `atlas-omni-studio-${ratio}-${Date.now()}.${ext}`;
            a.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 6000);
          };
          recorderRef.current = rec;
          rec.start(250);
        }

        const dataArr = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (myGen !== genRef.current || !audioCtxRef.current) return;
          analyser.getByteFrequencyData(dataArr);
          let sum = 0;
          const end = Math.min(48, dataArr.length);
          for (let i = 2; i < end; i++) sum += dataArr[i];
          const level = Math.min(1, sum / ((end - 2) * 140));
          setAudioLevel(level);
          setVoiceState(level > 0.04 ? "speaking" : "idle");
          rafRef.current = window.requestAnimationFrame(tick);
        };
        rafRef.current = window.requestAnimationFrame(tick);

        // Visual scale choreography matching the 50s storyboard:
        const firstCueTime = preparedCues[0]?.scheduledAtSec ?? 3;
        if (firstCueTime >= 2.5) {
          setCoreVisualPhase("hidden");
          timelineTimersRef.current.push(
            window.setTimeout(() => {
              if (myGen === genRef.current) setCoreVisualPhase("part1");
            }, Math.max(0, (firstCueTime - 0.35) * 1000))
          );
        } else {
          setCoreVisualPhase("part1");
        }

        timelineTimersRef.current.push(
          window.setTimeout(() => {
            if (myGen === genRef.current) setCoreVisualPhase("part2");
          }, 18000)
        );
        timelineTimersRef.current.push(
          window.setTimeout(() => {
            if (myGen === genRef.current) setCoreVisualPhase("part3");
          }, 30000)
        );

        const baseTime = ctx.currentTime + 0.08;
        let lastEndSec = 50;

        for (const cue of preparedCues) {
          if (myGen !== genRef.current) return;
          const decoded = await ctx.decodeAudioData(cue.audioBytes.slice(0));
          const src = ctx.createBufferSource();
          src.buffer = decoded;
          src.connect(analyser);
          src.start(baseTime + cue.scheduledAtSec);
          timelineSourcesRef.current.push(src);
          lastEndSec = Math.max(
            lastEndSec,
            cue.scheduledAtSec + cue.durationSec + 2
          );
        }

        timelineTimersRef.current.push(
          window.setTimeout(() => {
            if (myGen === genRef.current) stopPlayback();
          }, Math.ceil(lastEndSec * 1000))
        );
      };

      const waitBeforeStart = recordVideo ? Math.max(delaySec, 1) : delaySec;
      if (waitBeforeStart > 0) {
        delayTimerRef.current = window.setTimeout(
          () => void startNow(),
          waitBeforeStart * 1000
        );
      } else {
        await startNow();
      }
    },
    [delaySec, preparedCues, ratio, stopMic, stopPlayback]
  );

  // Export the complete 50s synchronized narration track as a single master WAV file!
  const exportMasterWav = useCallback(async () => {
    if (preparedCues.length === 0) return;
    const sampleRate = 24000;
    const maxEnd = Math.max(
      50,
      ...preparedCues.map((c) => c.scheduledAtSec + c.durationSec + 1)
    );
    const offline = new OfflineAudioContext(
      1,
      Math.ceil(maxEnd * sampleRate),
      sampleRate
    );

    for (const cue of preparedCues) {
      const decoded = await offline.decodeAudioData(cue.audioBytes.slice(0));
      const src = offline.createBufferSource();
      src.buffer = decoded;
      src.connect(offline.destination);
      src.start(cue.scheduledAtSec);
    }

    const rendered = await offline.startRendering();
    const wavBlob = encodeWavBlob(rendered);
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `atlas-omni-narracao-${Math.ceil(maxEnd)}s.wav`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }, [preparedCues]);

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
    if (timelinePlaying || voiceState === "speaking") {
      stopPlayback();
      return;
    }
    if (preparedCues.length > 0) {
      void playPreparedTimeline();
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
      ? {
          width: "min(100vw, calc(100vh * 16 / 9))",
          height: "min(100vh, calc(100vw * 9 / 16))",
        }
      : ratio === "9x16"
        ? {
            width: "min(100vw, calc(100vh * 9 / 16))",
            height: "min(100vh, calc(100vw * 16 / 9))",
          }
        : ratio === "4x5"
          ? {
              width: "min(100vw, calc(100vh * 4 / 5))",
              height: "min(100vh, calc(100vw * 5 / 4))",
            }
          : ratio === "1x1"
            ? { width: "min(100vw, 100vh)", height: "min(100vw, 100vh)" }
            : { width: "100vw", height: "100vh" };

  const phaseScaleClass =
    coreVisualPhase === "hidden"
      ? "scale-75 opacity-0"
      : coreVisualPhase === "part3"
        ? "scale-[1.48] sm:scale-[1.68] opacity-100"
        : coreVisualPhase === "part2"
          ? "scale-[1.24] sm:scale-[1.38] opacity-100"
          : "scale-105 sm:scale-115 opacity-100";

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

        {/* Pure text-free Atlas-A 9,400-particle Living Core with smooth timeline scale */}
        <div
          className={`relative z-10 flex items-center justify-center transition-all duration-[1800ms] ease-out ${phaseScaleClass}`}
        >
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

      {/* Hidden Director / Teleprompter / Timeline Panel (Press C to toggle, auto-hides on Play!) */}
      {drawerOpen && (
        <div className="fixed inset-x-4 bottom-5 z-50 mx-auto max-w-2xl rounded-2xl border border-white/15 bg-black/90 p-5 text-white shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab("timeline")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  tab === "timeline"
                    ? "bg-sky-400 text-black"
                    : "bg-white/10 text-zinc-300 hover:bg-white/20"
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                Timeline 50s (Pausas Exatas)
              </button>
              <button
                type="button"
                onClick={() => setTab("single")}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                  tab === "single"
                    ? "bg-sky-400 text-black"
                    : "bg-white/10 text-zinc-300 hover:bg-white/20"
                }`}
              >
                Fala Única
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="cursor-pointer rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {tab === "timeline" ? (
            <div>
              <p className="mb-2 text-[11px] text-zinc-400">
                Formato por linha: <code className="text-sky-300">SEGUNDO | FRASE | tom opcional</code> · Pré-carregue os áudios primeiro para latência zero durante a gravação.
              </p>
              <textarea
                rows={7}
                value={timelineText}
                onChange={(e) => {
                  setTimelineText(e.target.value);
                  setPreparedCues([]);
                  setPrepProgress("");
                }}
                className="w-full resize-y rounded-xl border border-white/15 bg-zinc-950/95 p-3 font-mono text-xs leading-relaxed text-zinc-100 focus:border-sky-400/60 focus:outline-none"
              />
              {prepProgress && (
                <p className="mt-2 text-xs text-sky-300">{prepProgress}</p>
              )}
            </div>
          ) : (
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
          )}

          {/* Format / Language / Tubes / Delay controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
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

          {/* Primary Actions Row */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void toggleMicReactive()}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium ${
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
              <span>{micLive ? "Parar Mic" : "Mic (M)"}</span>
            </button>

            {tab === "timeline" ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void prepareTimelineAudios()}
                  disabled={preparing}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
                >
                  {preparing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>1. Preparar Áudios</span>
                </button>

                {preparedCues.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => void exportMasterWav()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Baixar .WAV</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void playPreparedTimeline(false)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Testar 50s</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void playPreparedTimeline(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black shadow-[0_0_24px_rgba(30,200,255,0.45)] hover:bg-sky-100"
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>2. Gravar Vídeo + Áudio (50s)</span>
                    </button>
                  </>
                )}
              </div>
            ) : (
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
            )}
          </div>
        </div>
      )}
    </main>
  );
}
