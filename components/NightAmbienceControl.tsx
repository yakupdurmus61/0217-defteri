"use client";

import { useEffect, useRef, useState } from "react";
import { CloudRain, Volume2, VolumeX, Wind } from "lucide-react";

type AmbienceMode = "off" | "rain" | "wind";

interface AudioEngine {
  ctx: AudioContext;
  masterGain: GainNode;
  cleanup: () => void;
}

function createNoiseBuffer(
  ctx: AudioContext,
  seconds: number,
  type: "pink" | "brown"
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    if (type === "brown") {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      }
    } else {
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
        b6 = white * 0.115926;
      }
    }
  }
  return buffer;
}

function buildAmbienceEngine(
  mode: Exclude<AmbienceMode, "off">,
  volume: number
): AudioEngine {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new AudioCtx();

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(
    Math.max(0.001, volume * 0.55),
    ctx.currentTime + 0.8
  );
  masterGain.connect(ctx.destination);

  const timers: number[] = [];

  if (mode === "rain") {
    // 1. Warm steady rain bed
    const pinkSource = ctx.createBufferSource();
    pinkSource.buffer = createNoiseBuffer(ctx, 4, "pink");
    pinkSource.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(920, ctx.currentTime);

    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.setValueAtTime(160, ctx.currentTime);

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.65, ctx.currentTime);

    pinkSource.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(bedGain);
    bedGain.connect(masterGain);
    pinkSource.start();

    // 2. Soft window glass droplet impulses
    const dropBuffer = createNoiseBuffer(ctx, 1, "pink");
    const scheduleDrop = () => {
      if (ctx.state === "closed") return;
      const src = ctx.createBufferSource();
      src.buffer = dropBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(
        950 + Math.random() * 1400,
        ctx.currentTime
      );
      bp.Q.setValueAtTime(5.5, ctx.currentTime);

      const env = ctx.createGain();
      const now = ctx.currentTime;
      const peak = 0.04 + Math.random() * 0.08;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(peak, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      src.connect(bp);
      bp.connect(env);
      env.connect(masterGain);
      src.start(now, Math.random() * 0.6, 0.09);

      const nextMs = 140 + Math.random() * 480;
      const id = window.setTimeout(scheduleDrop, nextMs);
      timers.push(id);
    };
    scheduleDrop();

    return {
      ctx,
      masterGain,
      cleanup: () => {
        timers.forEach((id) => window.clearTimeout(id));
        try {
          pinkSource.stop();
        } catch {
          // ignore
        }
        ctx.close().catch(() => {});
      },
    };
  }

  // Night Wind (Gece Rüzgârı)
  const brownSource = ctx.createBufferSource();
  brownSource.buffer = createNoiseBuffer(ctx, 5, "brown");
  brownSource.loop = true;

  const band1 = ctx.createBiquadFilter();
  band1.type = "bandpass";
  band1.frequency.setValueAtTime(310, ctx.currentTime);
  band1.Q.setValueAtTime(2.4, ctx.currentTime);

  const lfo1 = ctx.createOscillator();
  lfo1.type = "sine";
  lfo1.frequency.setValueAtTime(0.11, ctx.currentTime);

  const lfoGain1 = ctx.createGain();
  lfoGain1.gain.setValueAtTime(140, ctx.currentTime);
  lfo1.connect(lfoGain1);
  lfoGain1.connect(band1.frequency);

  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.85, ctx.currentTime);

  const lfoAmp = ctx.createOscillator();
  lfoAmp.type = "sine";
  lfoAmp.frequency.setValueAtTime(0.07, ctx.currentTime);
  const lfoAmpGain = ctx.createGain();
  lfoAmpGain.gain.setValueAtTime(0.22, ctx.currentTime);
  lfoAmp.connect(lfoAmpGain);
  lfoAmpGain.connect(windGain.gain);

  brownSource.connect(band1);
  band1.connect(windGain);
  windGain.connect(masterGain);

  brownSource.start();
  lfo1.start();
  lfoAmp.start();

  return {
    ctx,
    masterGain,
    cleanup: () => {
      try {
        brownSource.stop();
        lfo1.stop();
        lfoAmp.stop();
      } catch {
        // ignore
      }
      ctx.close().catch(() => {});
    },
  };
}

export function NightAmbienceControl() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AmbienceMode>("off");
  const [volume, setVolume] = useState(0.38);

  const engineRef = useRef<AudioEngine | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Close popover on outside click
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.cleanup();
        engineRef.current = null;
      }
    };
  }, []);

  const selectMode = (nextMode: AmbienceMode) => {
    if (engineRef.current) {
      engineRef.current.cleanup();
      engineRef.current = null;
    }

    setMode(nextMode);

    if (nextMode !== "off") {
      try {
        engineRef.current = buildAmbienceEngine(nextMode, volume);
      } catch {
        setMode("off");
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    if (engineRef.current) {
      const { ctx, masterGain } = engineRef.current;
      masterGain.gain.setTargetAtTime(
        Math.max(0.0001, nextVol * 0.55),
        ctx.currentTime,
        0.08
      );
    }
  };

  const modeLabel =
    mode === "rain"
      ? "Yağmur"
      : mode === "wind"
        ? "Gece Rüzgârı"
        : "Gece Ambiyansı";

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Gece Ambiyansı ses kontrolü"
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] transition-all ${
          mode !== "off"
            ? "border-[#D4A359]/60 bg-[#D4A359]/12 text-[#D4A359]"
            : "border-[#1F242D] bg-[#13161C] text-[#8E929B] hover:border-[#D4A359]/50 hover:text-[#EDE7DB]"
        }`}
      >
        {mode === "rain" ? (
          <CloudRain className="h-3.5 w-3.5" />
        ) : mode === "wind" ? (
          <Wind className="h-3.5 w-3.5" />
        ) : (
          <VolumeX className="h-3.5 w-3.5" />
        )}
        <span className="hidden sm:inline">{modeLabel}</span>
        {mode !== "off" && (
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D4A359]"
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-[#1F242D] bg-[#13161C] p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)]">
          <p className="mb-3 font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
            Gece Masası Ambiyansı
          </p>

          <div className="space-y-1.5">
            {(
              [
                { id: "off", label: "Kapalı", icon: VolumeX },
                { id: "rain", label: "Cama Vuran Yağmur", icon: CloudRain },
                { id: "wind", label: "Gece Rüzgârı", icon: Wind },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const active = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => selectMode(option.id)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left font-mono text-xs transition-colors ${
                    active
                      ? "border-[#D4A359]/55 bg-[#D4A359]/12 text-[#D4A359]"
                      : "border-transparent bg-[#0B0D10]/70 text-[#8E929B] hover:text-[#EDE7DB]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-[#1F242D] pt-3">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[#8E929B]">
              <span className="inline-flex items-center gap-1">
                <Volume2 className="h-3 w-3 text-[#D4A359]" />
                Ses Seviyesi
              </span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="Ambiyans ses seviyesi"
              className="h-1.5 w-full cursor-pointer accent-[#D4A359]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
