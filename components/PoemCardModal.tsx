"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Image as ImageIcon, X } from "lucide-react";
import { slugifyTurkish } from "@/lib/utils";

export interface PoemCardModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  author: string;
  content: string;
  stamp?: string;
  filePrefix?: string;
}

type CardFormat = "post" | "story";

const FORMATS: Record<
  CardFormat,
  { width: number; height: number; label: string; sub: string }
> = {
  post: {
    width: 1080,
    height: 1350,
    label: "4:5 Gönderi",
    sub: "1080 × 1350",
  },
  story: {
    width: 1080,
    height: 1920,
    label: "9:16 Hikâye",
    sub: "1080 × 1920",
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const wrapped: string[] = [];
  let line = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      wrapped.push(line);
      line = words[i];
    }
  }
  wrapped.push(line);
  return wrapped;
}

function getResolvedFonts(): { serif: string; mono: string } {
  if (typeof window === "undefined") {
    return { serif: "Lora, Georgia, serif", mono: "JetBrains Mono, monospace" };
  }
  const style = getComputedStyle(document.documentElement);
  const lora = style.getPropertyValue("--font-lora").trim();
  const mono = style.getPropertyValue("--font-jetbrains-mono").trim();
  return {
    serif: lora ? `${lora}, Lora, Georgia, serif` : "Lora, Georgia, serif",
    mono: mono
      ? `${mono}, "JetBrains Mono", monospace`
      : '"JetBrains Mono", monospace',
  };
}

export function PoemCardModal({
  open,
  onClose,
  title,
  author,
  content,
  stamp = "02.17",
  filePrefix,
}: PoemCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<CardFormat>("post");
  const [downloading, setDownloading] = useState(false);

  const nonEmptyLines = useMemo(() => {
    return content
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  }, [content]);

  const [customSelection, setCustomSelection] = useState<{
    source: string;
    indices: number[];
  } | null>(null);

  const defaultIndices = useMemo(() => {
    const initialCount = Math.min(nonEmptyLines.length, 6);
    return Array.from({ length: initialCount }, (_, i) => i);
  }, [nonEmptyLines.length]);

  const selectedIndices =
    customSelection && customSelection.source === content
      ? customSelection.indices
      : defaultIndices;

  const updateSelectedIndices = (next: number[]) => {
    setCustomSelection({ source: content, indices: next });
  };

  // Lock body scroll and Escape key handler
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const selectedVerses = useMemo(() => {
    const sorted = [...selectedIndices].sort((a, b) => a - b);
    const chosen = sorted
      .map((idx) => nonEmptyLines[idx])
      .filter((v): v is string => Boolean(v));
    return chosen.length > 0 ? chosen : nonEmptyLines.slice(0, 4);
  }, [selectedIndices, nonEmptyLines]);

  // Render high-res canvas poster
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const drawPoster = async () => {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Devam et
        }
      }
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { width, height } = FORMATS[format];
      canvas.width = width;
      canvas.height = height;

      const { serif, mono } = getResolvedFonts();

      // 1. Deep night paper base (#0B0D10)
      ctx.fillStyle = "#0B0D10";
      ctx.fillRect(0, 0, width, height);

      // 2. Warm top amber desk-lamp glow
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.08,
        20,
        width * 0.5,
        height * 0.18,
        width * 0.85
      );
      glow.addColorStop(0, "rgba(212, 163, 89, 0.14)");
      glow.addColorStop(0.55, "rgba(212, 163, 89, 0.04)");
      glow.addColorStop(1, "rgba(11, 13, 16, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 3. Subtle architectural notebook grid on outer background
      ctx.strokeStyle = "rgba(237, 231, 219, 0.024)";
      ctx.lineWidth = 1;
      const gridStep = 72;
      for (let x = gridStep; x < width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = gridStep; y < height; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 4. Deterministic tactile paper grain (lightweight micro-specks)
      let seed = 2172026;
      const nextRand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
      for (let i = 0; i < 4200; i++) {
        const gx = nextRand() * width;
        const gy = nextRand() * height;
        const alpha = nextRand() * 0.032;
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(212, 163, 89, ${alpha})`
            : `rgba(237, 231, 219, ${alpha})`;
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }

      // 5. Elevated dark-ink inner card (#13161C) with fine amber hairline border
      const padX = format === "story" ? 84 : 78;
      const padY = format === "story" ? 150 : 96;
      const cardX = padX;
      const cardY = padY;
      const cardW = width - padX * 2;
      const cardH = height - padY * 2;

      ctx.fillStyle = "rgba(19, 22, 28, 0.94)";
      ctx.fillRect(cardX, cardY, cardW, cardH);

      // Outer subtle border
      ctx.strokeStyle = "#1F242D";
      ctx.lineWidth = 2;
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      // Inner fine amber frame
      const inset = 22;
      ctx.strokeStyle = "rgba(212, 163, 89, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        cardX + inset,
        cardY + inset,
        cardW - inset * 2,
        cardH - inset * 2
      );

      // Subtle top amber highlight bar
      const topLine = ctx.createLinearGradient(cardX, 0, cardX + cardW, 0);
      topLine.addColorStop(0, "rgba(212, 163, 89, 0)");
      topLine.addColorStop(0.5, "rgba(212, 163, 89, 0.85)");
      topLine.addColorStop(1, "rgba(212, 163, 89, 0)");
      ctx.fillStyle = topLine;
      ctx.fillRect(cardX + inset, cardY + inset, cardW - inset * 2, 2);

      // 6. Top stamp & amber dot
      const centerX = width / 2;
      const topStampY = cardY + (format === "story" ? 128 : 104);

      ctx.fillStyle = "#D4A359";
      ctx.beginPath();
      ctx.arc(centerX, topStampY - 34, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `500 22px ${mono}`;
      ctx.fillStyle = "rgba(212, 163, 89, 0.88)";
      ctx.fillText(stamp.toUpperCase(), centerX, topStampY);

      // Decorative opening quotation mark
      ctx.font = `400 92px ${serif}`;
      ctx.fillStyle = "rgba(212, 163, 89, 0.35)";
      ctx.fillText("“", centerX, topStampY + 86);

      // 7. Auto-sized centered Lora verses
      const maxTextWidth = cardW - 160;
      const availableHeight =
        cardH - (format === "story" ? 640 : 500);

      let fontSize = format === "story" ? 44 : 40;
      let wrappedLines: string[] = [];
      let lineHeight = fontSize * 1.65;

      while (fontSize >= 24) {
        ctx.font = `400 ${fontSize}px ${serif}`;
        lineHeight = Math.round(fontSize * 1.62);
        wrappedLines = [];
        for (const verse of selectedVerses) {
          const parts = wrapCanvasText(ctx, verse, maxTextWidth);
          wrappedLines.push(...parts);
        }
        if (wrappedLines.length * lineHeight <= availableHeight) {
          break;
        }
        fontSize -= 2;
      }

      const textBlockHeight = wrappedLines.length * lineHeight;
      const verseAreaTop = topStampY + 125;
      const verseAreaBottom = cardY + cardH - (format === "story" ? 310 : 255);
      const startY =
        verseAreaTop +
        Math.max(0, (verseAreaBottom - verseAreaTop - textBlockHeight) / 2) +
        lineHeight / 2;

      ctx.font = `400 ${fontSize}px ${serif}`;
      ctx.fillStyle = "#EDE7DB";
      wrappedLines.forEach((line, i) => {
        ctx.fillText(line, centerX, startY + i * lineHeight);
      });

      // 8. Amber divider + Title & Author
      const metaBaseY = cardY + cardH - (format === "story" ? 235 : 195);

      ctx.fillStyle = "rgba(212, 163, 89, 0.55)";
      ctx.fillRect(centerX - 42, metaBaseY - 46, 84, 1.5);

      ctx.font = `500 32px ${serif}`;
      ctx.fillStyle = "#EDE7DB";
      ctx.fillText(title, centerX, metaBaseY);

      ctx.font = `400 22px ${mono}`;
      ctx.fillStyle = "#D4A359";
      ctx.fillText(author, centerX, metaBaseY + 42);

      // 9. Bottom 02.17 Defteri signature
      ctx.font = `400 20px ${mono}`;
      ctx.fillStyle = "#8E929B";
      ctx.fillText("— 02.17 DEFTERİ", centerX, cardY + cardH - 64);
    };

    drawPoster();

    return () => {
      cancelled = true;
    };
  }, [open, format, selectedVerses, title, author, stamp]);

  if (!open) return null;

  const toggleLine = (idx: number) => {
    if (selectedIndices.includes(idx)) {
      if (selectedIndices.length === 1) return; // En az 1 dize seçili kalsın
      updateSelectedIndices(selectedIndices.filter((item) => item !== idx));
    } else {
      updateSelectedIndices([...selectedIndices, idx].sort((a, b) => a - b));
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setDownloading(true);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setDownloading(false);
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const safeName = slugifyTurkish(filePrefix || title || "siir");
        const suffix = format === "story" ? "hikaye-9x16" : "gonderi-4x5";
        a.href = url;
        a.download = `0217-${safeName}-${suffix}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setDownloading(false);
      },
      "image/png",
      1
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instagram Şiir Kartı Oluşturucu"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#1F242D] bg-[#13161C] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#1F242D] px-6 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="h-4 w-4 text-[#D4A359]" />
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#D4A359] uppercase">
                Instagram Kart Atölyesi
              </p>
              <h3 className="text-lg font-medium text-[#EDE7DB]">
                Şiir Kartı Oluştur — {title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kart oluşturucuyu kapat"
            className="cursor-pointer rounded-lg border border-[#1F242D] bg-[#0B0D10] p-2 text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12 sm:p-8">
          {/* Left Controls */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* Format Selector */}
            <div>
              <p className="mb-2.5 font-mono text-[11px] tracking-[0.18em] text-[#8E929B] uppercase">
                Boyut Seçimi
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(["post", "story"] as const).map((key) => {
                  const active = format === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFormat(key)}
                      className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? "border-[#D4A359] bg-[#D4A359]/12 text-[#D4A359]"
                          : "border-[#1F242D] bg-[#0B0D10] text-[#8E929B] hover:border-[#8E929B]/40 hover:text-[#EDE7DB]"
                      }`}
                    >
                      <p className="font-mono text-xs font-medium">
                        {FORMATS[key].label}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] opacity-75">
                        {FORMATS[key].sub}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Verse Selector */}
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] tracking-[0.18em] text-[#8E929B] uppercase">
                  Dizeleri Seç ({selectedIndices.length}/{nonEmptyLines.length})
                </p>
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedIndices(
                        Array.from(
                          { length: Math.min(nonEmptyLines.length, 4) },
                          (_, i) => i
                        )
                      )
                    }
                    className="cursor-pointer text-[#D4A359] hover:text-[#EDE7DB]"
                  >
                    İlk 4 Dize
                  </button>
                  <span className="text-[#1F242D]">|</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedIndices(nonEmptyLines.map((_, i) => i))
                    }
                    className="cursor-pointer text-[#8E929B] hover:text-[#EDE7DB]"
                  >
                    Tümü
                  </button>
                </div>
              </div>

              <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border border-[#1F242D] bg-[#0B0D10] p-2.5 lg:max-h-80">
                {nonEmptyLines.map((line, idx) => {
                  const checked = selectedIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleLine(idx)}
                      className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        checked
                          ? "border-[#D4A359]/45 bg-[#D4A359]/10 text-[#EDE7DB]"
                          : "border-transparent text-[#8E929B] hover:bg-[#13161C] hover:text-[#EDE7DB]/80"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-[#D4A359] bg-[#D4A359] text-[#0B0D10]"
                            : "border-[#1F242D]"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span className="font-serif leading-relaxed">{line}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Download Action */}
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D4A359] px-5 py-3 font-mono text-xs font-medium tracking-[0.16em] text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b] disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>
                {downloading ? "Hazırlanıyor..." : "PNG Olarak İndir"}
              </span>
            </button>
          </div>

          {/* Right Canvas Preview */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#1F242D] bg-[#0B0D10]/90 p-5 lg:col-span-7">
            <canvas
              ref={canvasRef}
              aria-label="Instagram şiir kartı önizlemesi"
              className={`max-h-[60vh] w-auto rounded-lg border border-[#1F242D] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ${
                format === "story" ? "aspect-[9/16]" : "aspect-[4/5]"
              }`}
            />
            <p className="mt-3 font-mono text-[10px] tracking-wider text-[#8E929B]">
              Yüksek çözünürlüklü PNG ({FORMATS[format].sub} px)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
