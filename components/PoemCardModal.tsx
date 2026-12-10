"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Image as ImageIcon, Layers, X } from "lucide-react";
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
type CardStyle = "desk" | "minimal";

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

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawProceduralGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  maxAlpha: number,
  seedStart: number
) {
  let seed = seedStart;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const gx = x + nextRand() * w;
    const gy = y + nextRand() * h;
    const alpha = nextRand() * maxAlpha;
    ctx.fillStyle =
      i % 3 === 0
        ? `rgba(212, 163, 89, ${alpha})`
        : `rgba(237, 231, 219, ${alpha})`;
    ctx.fillRect(gx, gy, 1.4, 1.4);
  }
}

/**
 * Vector Canvas 2D Inkwell (Mürekkep Hokkası) — chamfered dark glass bottle,
 * midnight/amber ink reservoir, glass refraction highlights, and knurled brass cap.
 */
function drawInkwell(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  monoFont: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // 1. Soft tabletop cast shadow (away from top-left lamp)
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
  ctx.filter = "blur(18px)";
  ctx.beginPath();
  ctx.ellipse(22, 62, 76, 28, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Contact ambient occlusion directly under bottle base
  ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
  ctx.beginPath();
  ctx.ellipse(4, 58, 62, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Chamfered dark glass bottle silhouette
  const drawBottlePath = () => {
    ctx.beginPath();
    ctx.moveTo(-42, -32);
    ctx.lineTo(42, -32);
    ctx.lineTo(60, -10);
    ctx.lineTo(60, 44);
    ctx.lineTo(48, 58);
    ctx.lineTo(-48, 58);
    ctx.lineTo(-60, 44);
    ctx.lineTo(-60, -10);
    ctx.closePath();
  };

  const glassGrad = ctx.createLinearGradient(-62, -32, 62, 58);
  glassGrad.addColorStop(0, "#232A36");
  glassGrad.addColorStop(0.28, "#141820");
  glassGrad.addColorStop(0.62, "#0B0E14");
  glassGrad.addColorStop(0.88, "#161B25");
  glassGrad.addColorStop(1, "#0C0F15");

  drawBottlePath();
  ctx.fillStyle = glassGrad;
  ctx.fill();

  // Clip interior to render dark ink level + reflections
  ctx.save();
  drawBottlePath();
  ctx.clip();

  // Interior ink liquid (deep midnight indigo with warm amber rim sheen)
  const inkGrad = ctx.createLinearGradient(0, 0, 0, 58);
  inkGrad.addColorStop(0, "#1C2438");
  inkGrad.addColorStop(0.22, "#0E1422");
  inkGrad.addColorStop(0.7, "#070910");
  inkGrad.addColorStop(1, "#040509");

  ctx.fillStyle = inkGrad;
  ctx.beginPath();
  ctx.moveTo(-64, 4);
  ctx.quadraticCurveTo(0, 10, 64, 4);
  ctx.lineTo(64, 62);
  ctx.lineTo(-64, 62);
  ctx.closePath();
  ctx.fill();

  // Subtle amber lamp catchlight along ink meniscus
  const meniscusGrad = ctx.createLinearGradient(-56, 5, 56, 5);
  meniscusGrad.addColorStop(0, "rgba(212, 163, 89, 0.35)");
  meniscusGrad.addColorStop(0.45, "rgba(212, 163, 89, 0.16)");
  meniscusGrad.addColorStop(1, "rgba(237, 231, 219, 0.05)");
  ctx.strokeStyle = meniscusGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-56, 5);
  ctx.quadraticCurveTo(0, 11, 56, 5);
  ctx.stroke();

  // Thick glass bottom refraction band
  ctx.fillStyle = "rgba(237, 231, 219, 0.06)";
  ctx.fillRect(-58, 46, 116, 12);

  // Crisp left shoulder glass light reflections (facing top-left desk lamp)
  const leftSpec = ctx.createLinearGradient(-52, -26, -30, 44);
  leftSpec.addColorStop(0, "rgba(255, 252, 245, 0.34)");
  leftSpec.addColorStop(0.45, "rgba(255, 248, 235, 0.14)");
  leftSpec.addColorStop(1, "rgba(255, 255, 255, 0.02)");
  ctx.fillStyle = leftSpec;
  ctx.beginPath();
  ctx.moveTo(-48, -10);
  ctx.lineTo(-37, -10);
  ctx.lineTo(-37, 42);
  ctx.lineTo(-48, 42);
  ctx.closePath();
  ctx.fill();

  // Thin crisp white glass specular streak
  ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-42, -26);
  ctx.lineTo(-52, -9);
  ctx.lineTo(-52, 34);
  ctx.stroke();

  // Subtle right rim glass bounce
  ctx.strokeStyle = "rgba(212, 163, 89, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(52, -6);
  ctx.lineTo(52, 38);
  ctx.stroke();

  // Small vintage dark paper bottle label
  roundedRectPath(ctx, -30, 14, 60, 26, 3);
  ctx.fillStyle = "rgba(13, 16, 22, 0.9)";
  ctx.fill();
  ctx.strokeStyle = "rgba(212, 163, 89, 0.42)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 10px ${monoFont}`;
  ctx.fillStyle = "rgba(212, 163, 89, 0.85)";
  ctx.fillText("02.17", 0, 27);

  ctx.restore();

  // Crisp bottle outer rim
  drawBottlePath();
  ctx.strokeStyle = "rgba(237, 231, 219, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 3. Dark glass neck collar
  const neckGrad = ctx.createLinearGradient(-24, -46, 24, -32);
  neckGrad.addColorStop(0, "#2A3240");
  neckGrad.addColorStop(0.5, "#11151C");
  neckGrad.addColorStop(1, "#1D232E");
  roundedRectPath(ctx, -22, -46, 44, 16, 3);
  ctx.fillStyle = neckGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(237, 231, 219, 0.16)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // 4. Knurled Brass / Amber Cap (#D4A359)
  const capGrad = ctx.createLinearGradient(-29, -76, 29, -44);
  capGrad.addColorStop(0, "#8B652D");
  capGrad.addColorStop(0.24, "#F0CA87");
  capGrad.addColorStop(0.48, "#D4A359");
  capGrad.addColorStop(0.78, "#946C31");
  capGrad.addColorStop(1, "#6A4B1E");

  roundedRectPath(ctx, -29, -76, 58, 32, 5);
  ctx.fillStyle = capGrad;
  ctx.fill();

  // Vertical knurling grooves on brass cap
  for (let gx = -24; gx <= 24; gx += 4.8) {
    ctx.strokeStyle = "rgba(11, 13, 16, 0.34)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(gx, -71);
    ctx.lineTo(gx, -48);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 245, 220, 0.25)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(gx + 1.5, -71);
    ctx.lineTo(gx + 1.5, -48);
    ctx.stroke();
  }

  // Cap top bevel & bottom collar trim
  ctx.fillStyle = "rgba(255, 244, 214, 0.3)";
  ctx.fillRect(-26, -75, 52, 2.5);
  ctx.strokeStyle = "rgba(11, 13, 16, 0.55)";
  ctx.lineWidth = 1.2;
  roundedRectPath(ctx, -29, -76, 58, 32, 5);
  ctx.stroke();

  ctx.restore();
}

/**
 * Vector Canvas 2D Fountain Pen (Dolma Kalem) — matte black barrel,
 * gold (#D4A359) trim rings & clip, detailed 18K gold nib with slit and breather hole,
 * resting diagonally at ~35° across the bottom-right corner of the notebook & desk.
 */
function drawFountainPen(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  // Pointing up-left (~35 deg angle across bottom-right corner)
  ctx.rotate((-145 * Math.PI) / 180);
  ctx.scale(scale, scale);

  // Helper for full pen outer shadow
  const drawPenShadowSilhouette = () => {
    ctx.beginPath();
    ctx.moveTo(-195, -9);
    ctx.lineTo(132, -13);
    ctx.lineTo(192, -6);
    ctx.lineTo(246, 0);
    ctx.lineTo(192, 6);
    ctx.lineTo(132, 13);
    ctx.lineTo(-195, 9);
    ctx.quadraticCurveTo(-212, 0, -195, -9);
    ctx.closePath();
  };

  // 1. Soft pen cast shadow on notebook page & tabletop
  ctx.save();
  ctx.translate(-14, -18);
  ctx.fillStyle = "rgba(0, 0, 0, 0.68)";
  ctx.filter = "blur(14px)";
  drawPenShadowSilhouette();
  ctx.fill();
  ctx.restore();

  // 2. Matte Black Barrel (Gövde)
  const barrelGrad = ctx.createLinearGradient(0, -15, 0, 15);
  barrelGrad.addColorStop(0, "#101319");
  barrelGrad.addColorStop(0.22, "#2B313E");
  barrelGrad.addColorStop(0.38, "#1A1E27");
  barrelGrad.addColorStop(0.75, "#0B0D12");
  barrelGrad.addColorStop(1, "#06070A");

  ctx.beginPath();
  ctx.moveTo(-194, -10.5);
  ctx.lineTo(120, -14.5);
  ctx.lineTo(120, 14.5);
  ctx.lineTo(-194, 10.5);
  ctx.quadraticCurveTo(-212, 7, -212, 0);
  ctx.quadraticCurveTo(-212, -7, -194, -10.5);
  ctx.closePath();
  ctx.fillStyle = barrelGrad;
  ctx.fill();

  // Subtle top matte sheen along barrel
  ctx.strokeStyle = "rgba(237, 231, 219, 0.15)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-190, -6.5);
  ctx.lineTo(116, -9.5);
  ctx.stroke();

  // 3. Gold End Finial Ring + Double Center Trim Rings (#D4A359)
  const goldVertGrad = (yTop: number, yBot: number) => {
    const g = ctx.createLinearGradient(0, yTop, 0, yBot);
    g.addColorStop(0, "#7C5A26");
    g.addColorStop(0.28, "#F5D496");
    g.addColorStop(0.55, "#D4A359");
    g.addColorStop(0.85, "#8E682E");
    g.addColorStop(1, "#5C4018");
    return g;
  };

  // Tail ring
  ctx.fillStyle = goldVertGrad(-11, 11);
  ctx.fillRect(-190, -10.5, 6, 21);

  // Double decorative rings near grip
  ctx.fillStyle = goldVertGrad(-15, 15);
  ctx.fillRect(102, -14.5, 5, 29);
  ctx.fillRect(111, -14.6, 8, 29.2);

  // 4. Elegant Gold Pocket Clip running along barrel edge
  ctx.save();
  ctx.fillStyle = goldVertGrad(-19, -9);
  ctx.beginPath();
  ctx.moveTo(-176, -11);
  ctx.lineTo(-42, -14.5);
  ctx.quadraticCurveTo(-30, -15, -28, -11.5);
  ctx.quadraticCurveTo(-30, -8.5, -42, -9.5);
  ctx.lineTo(-176, -7.5);
  ctx.closePath();
  ctx.fill();

  // Clip rounded ball tip
  ctx.beginPath();
  ctx.arc(-32, -12, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = "#F2CF8E";
  ctx.fill();
  ctx.restore();

  // 5. Tapered Grip Section (Tutma Kısmı)
  const gripGrad = ctx.createLinearGradient(0, -13, 0, 13);
  gripGrad.addColorStop(0, "#12151C");
  gripGrad.addColorStop(0.26, "#2D3442");
  gripGrad.addColorStop(0.65, "#0D1016");
  gripGrad.addColorStop(1, "#07090D");

  ctx.beginPath();
  ctx.moveTo(120, -13.2);
  ctx.quadraticCurveTo(156, -10.5, 184, -8.5);
  ctx.lineTo(184, 8.5);
  ctx.quadraticCurveTo(156, 10.5, 120, 13.2);
  ctx.closePath();
  ctx.fillStyle = gripGrad;
  ctx.fill();

  // Gold collar ring at nib base
  ctx.fillStyle = goldVertGrad(-9, 9);
  ctx.fillRect(181, -8.8, 5.5, 17.6);

  // 6. Sculpted Gold Fountain Pen Nib (Dolma Kalem Ucu)
  const nibGrad = ctx.createLinearGradient(186, -13, 248, 13);
  nibGrad.addColorStop(0, "#B0823B");
  nibGrad.addColorStop(0.32, "#F6D89D");
  nibGrad.addColorStop(0.58, "#D4A359");
  nibGrad.addColorStop(0.85, "#9A7233");
  nibGrad.addColorStop(1, "#E5BD76");

  ctx.beginPath();
  ctx.moveTo(186, -8.2);
  ctx.quadraticCurveTo(204, -13.5, 214, -9.8);
  ctx.quadraticCurveTo(232, -4.5, 248, 0);
  ctx.quadraticCurveTo(232, 4.5, 214, 9.8);
  ctx.quadraticCurveTo(204, 13.5, 186, 8.2);
  ctx.closePath();
  ctx.fillStyle = nibGrad;
  ctx.fill();

  ctx.strokeStyle = "rgba(92, 64, 24, 0.7)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Decorative nib engraving wings
  ctx.strokeStyle = "rgba(88, 60, 20, 0.45)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(193, -5.5);
  ctx.quadraticCurveTo(205, -7.5, 214, -4.5);
  ctx.moveTo(193, 5.5);
  ctx.quadraticCurveTo(205, 7.5, 214, 4.5);
  ctx.stroke();

  // Nib center ink slit (from breather hole to tipping point)
  ctx.strokeStyle = "#0B0D10";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(212, 0);
  ctx.lineTo(247, 0);
  ctx.stroke();

  // Breather hole (Nefes deliği)
  ctx.fillStyle = "#0B0D10";
  ctx.beginPath();
  ctx.arc(211, 0, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 242, 208, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Tiny gleaming iridium nib tip
  ctx.fillStyle = "#EDE7DB";
  ctx.beginPath();
  ctx.arc(247.5, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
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
  const [cardStyle, setCardStyle] = useState<CardStyle>("desk");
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
      const isStory = format === "story";
      canvas.width = width;
      canvas.height = height;

      const { serif, mono } = getResolvedFonts();

      if (cardStyle === "minimal") {
        // =============================================================
        // SADE ÇERÇEVE TASARIMI
        // =============================================================
        ctx.fillStyle = "#0B0D10";
        ctx.fillRect(0, 0, width, height);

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

        ctx.strokeStyle = "rgba(237, 231, 219, 0.024)";
        ctx.lineWidth = 1;
        for (let x = 72; x < width; x += 72) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 72; y < height; y += 72) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        drawProceduralGrain(ctx, 0, 0, width, height, 4200, 0.032, 2172026);

        const padX = isStory ? 84 : 78;
        const padY = isStory ? 150 : 96;
        const cardX = padX;
        const cardY = padY;
        const cardW = width - padX * 2;
        const cardH = height - padY * 2;

        ctx.fillStyle = "rgba(19, 22, 28, 0.94)";
        ctx.fillRect(cardX, cardY, cardW, cardH);

        ctx.strokeStyle = "#1F242D";
        ctx.lineWidth = 2;
        ctx.strokeRect(cardX, cardY, cardW, cardH);

        const inset = 22;
        ctx.strokeStyle = "rgba(212, 163, 89, 0.42)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(
          cardX + inset,
          cardY + inset,
          cardW - inset * 2,
          cardH - inset * 2
        );

        const topLine = ctx.createLinearGradient(cardX, 0, cardX + cardW, 0);
        topLine.addColorStop(0, "rgba(212, 163, 89, 0)");
        topLine.addColorStop(0.5, "rgba(212, 163, 89, 0.85)");
        topLine.addColorStop(1, "rgba(212, 163, 89, 0)");
        ctx.fillStyle = topLine;
        ctx.fillRect(cardX + inset, cardY + inset, cardW - inset * 2, 2);

        const centerX = width / 2;
        const topStampY = cardY + (isStory ? 128 : 104);

        ctx.fillStyle = "#D4A359";
        ctx.beginPath();
        ctx.arc(centerX, topStampY - 34, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `500 22px ${mono}`;
        ctx.fillStyle = "rgba(212, 163, 89, 0.88)";
        ctx.fillText(stamp.toUpperCase(), centerX, topStampY);

        ctx.font = `400 92px ${serif}`;
        ctx.fillStyle = "rgba(212, 163, 89, 0.35)";
        ctx.fillText("“", centerX, topStampY + 86);

        const maxTextWidth = cardW - 160;
        const availableHeight = cardH - (isStory ? 640 : 500);
        let fontSize = isStory ? 44 : 40;
        let wrappedLines: string[] = [];
        let lineHeight = fontSize * 1.65;

        while (fontSize >= 24) {
          ctx.font = `400 ${fontSize}px ${serif}`;
          lineHeight = Math.round(fontSize * 1.62);
          wrappedLines = [];
          for (const verse of selectedVerses) {
            wrappedLines.push(...wrapCanvasText(ctx, verse, maxTextWidth));
          }
          if (wrappedLines.length * lineHeight <= availableHeight) break;
          fontSize -= 2;
        }

        const textBlockHeight = wrappedLines.length * lineHeight;
        const verseAreaTop = topStampY + 125;
        const verseAreaBottom = cardY + cardH - (isStory ? 310 : 255);
        const startY =
          verseAreaTop +
          Math.max(0, (verseAreaBottom - verseAreaTop - textBlockHeight) / 2) +
          lineHeight / 2;

        ctx.font = `400 ${fontSize}px ${serif}`;
        ctx.fillStyle = "#EDE7DB";
        wrappedLines.forEach((line, i) => {
          ctx.fillText(line, centerX, startY + i * lineHeight);
        });

        const metaBaseY = cardY + cardH - (isStory ? 235 : 195);
        ctx.fillStyle = "rgba(212, 163, 89, 0.55)";
        ctx.fillRect(centerX - 42, metaBaseY - 46, 84, 1.5);

        ctx.font = `500 32px ${serif}`;
        ctx.fillStyle = "#EDE7DB";
        ctx.fillText(title, centerX, metaBaseY);

        ctx.font = `400 22px ${mono}`;
        ctx.fillStyle = "#D4A359";
        ctx.fillText(author, centerX, metaBaseY + 42);

        ctx.font = `400 20px ${mono}`;
        ctx.fillStyle = "#8E929B";
        ctx.fillText("— 02.17 DEFTERİ", centerX, cardY + cardH - 64);
        return;
      }

      // =============================================================
      // DEFTER MASASI TASARIMI (Gece Masası, Eğimli Defter, Hokka, Kalem)
      // =============================================================

      // 1. Desk Background (#07090C -> #0D1016 radial gradient) + procedural grain
      const deskGrad = ctx.createRadialGradient(
        width * 0.45,
        height * 0.4,
        40,
        width * 0.5,
        height * 0.52,
        height * 0.78
      );
      deskGrad.addColorStop(0, "#0D1016");
      deskGrad.addColorStop(0.58, "#0A0C11");
      deskGrad.addColorStop(1, "#07090C");
      ctx.fillStyle = deskGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle desk surface grain streaks
      ctx.strokeStyle = "rgba(237, 231, 219, 0.015)";
      ctx.lineWidth = 1;
      for (let y = 24; y < height; y += 34) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      drawProceduralGrain(ctx, 0, 0, width, height, 5200, 0.028, 217001);

      // Warm amber night-lamp glow from top-left toward center
      const lampGlow = ctx.createRadialGradient(
        width * 0.12,
        height * 0.08,
        15,
        width * 0.28,
        height * 0.25,
        width * 0.96
      );
      lampGlow.addColorStop(0, "rgba(212, 163, 89, 0.13)");
      lampGlow.addColorStop(0.45, "rgba(212, 163, 89, 0.05)");
      lampGlow.addColorStop(1, "rgba(7, 9, 12, 0)");
      ctx.fillStyle = lampGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Tilted Notebook Page Stack (-2.2 degrees)
      const pageW = Math.round(width * 0.8); // 864px
      const pageH = Math.round(height * (isStory ? 0.75 : 0.77));
      const pageCenterX = width * 0.5;
      const pageCenterY = height * (isStory ? 0.465 : 0.465);

      // Under-sheet #1 (deepest layer, slightly more tilted & peeking out 6px)
      ctx.save();
      ctx.translate(pageCenterX - 6, pageCenterY + 10);
      ctx.rotate((-4.1 * Math.PI) / 180);
      ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
      ctx.shadowBlur = 35;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 18;
      roundedRectPath(ctx, -pageW / 2, -pageH / 2, pageW, pageH, 10);
      ctx.fillStyle = "#0E1117";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#1F242D";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Under-sheet #2 (middle layer, peeking out ~5px)
      ctx.save();
      ctx.translate(pageCenterX + 6, pageCenterY + 6);
      ctx.rotate((-3.1 * Math.PI) / 180);
      roundedRectPath(ctx, -pageW / 2, -pageH / 2, pageW, pageH, 10);
      ctx.fillStyle = "#10141B";
      ctx.fill();
      ctx.strokeStyle = "#1F242D";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Main Notebook Sheet (-2.2 degrees)
      ctx.save();
      ctx.translate(pageCenterX, pageCenterY);
      ctx.rotate((-2.2 * Math.PI) / 180);

      // Realistic drop shadow on the desk
      ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
      ctx.shadowBlur = 45;
      ctx.shadowOffsetX = 6;
      ctx.shadowOffsetY = 20;
      roundedRectPath(ctx, -pageW / 2, -pageH / 2, pageW, pageH, 10);
      ctx.fillStyle = "#13161C";
      ctx.fill();

      // Reset shadow and clip to page surface
      ctx.shadowColor = "transparent";
      ctx.save();
      roundedRectPath(ctx, -pageW / 2, -pageH / 2, pageW, pageH, 10);
      ctx.clip();

      // Subtle warm lamp sheen across top-left corner of the page
      const pageSheen = ctx.createRadialGradient(
        -pageW * 0.4,
        -pageH * 0.42,
        20,
        -pageW * 0.15,
        -pageH * 0.2,
        pageW * 0.95
      );
      pageSheen.addColorStop(0, "rgba(212, 163, 89, 0.055)");
      pageSheen.addColorStop(0.55, "rgba(212, 163, 89, 0.015)");
      pageSheen.addColorStop(1, "rgba(19, 22, 28, 0)");
      ctx.fillStyle = pageSheen;
      ctx.fillRect(-pageW / 2, -pageH / 2, pageW, pageH);

      // Faint horizontal notebook ruling lines
      const ruleSpacing = isStory ? 54 : 46;
      const ruleStartY = -pageH / 2 + (isStory ? 168 : 138);
      const ruleEndY = pageH / 2 - (isStory ? 115 : 95);
      ctx.strokeStyle = "rgba(237, 231, 219, 0.045)";
      ctx.lineWidth = 1;
      for (let ry = ruleStartY; ry <= ruleEndY; ry += ruleSpacing) {
        ctx.beginPath();
        ctx.moveTo(-pageW / 2 + 24, ry);
        ctx.lineTo(pageW / 2 - 24, ry);
        ctx.stroke();
      }

      // Classic left notebook vertical margin rule (amber / muted crimson)
      const marginX = -pageW / 2 + 78;
      ctx.strokeStyle = "rgba(212, 163, 89, 0.28)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(marginX, -pageH / 2);
      ctx.lineTo(marginX, pageH / 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(158, 74, 71, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(marginX + 6, -pageH / 2);
      ctx.lineTo(marginX + 6, pageH / 2);
      ctx.stroke();

      // Fine tactile paper grain inside page
      drawProceduralGrain(
        ctx,
        -pageW / 2,
        -pageH / 2,
        pageW,
        pageH,
        3200,
        0.026,
        90217
      );

      // Subtle top amber highlight rim
      const pageTopGlow = ctx.createLinearGradient(-pageW / 2, 0, pageW / 2, 0);
      pageTopGlow.addColorStop(0, "rgba(212, 163, 89, 0.45)");
      pageTopGlow.addColorStop(0.5, "rgba(212, 163, 89, 0.16)");
      pageTopGlow.addColorStop(1, "rgba(212, 163, 89, 0)");
      ctx.fillStyle = pageTopGlow;
      ctx.fillRect(-pageW / 2, -pageH / 2, pageW, 2);

      // --- Typography inside the notebook page ---
      // Visual horizontal center of writing area (between margin line and right edge)
      const textCenterX = 24;
      const maxTextWidth = pageW - 210;

      // Top Stamp (02.17 • Tarih • Mekân)
      const stampY = -pageH / 2 + (isStory ? 96 : 78);
      ctx.fillStyle = "#D4A359";
      ctx.beginPath();
      ctx.arc(textCenterX, stampY - 26, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `500 19px ${mono}`;
      ctx.fillStyle = "rgba(212, 163, 89, 0.88)";
      ctx.fillText(stamp.toUpperCase(), textCenterX, stampY);

      // Opening decorative quote mark
      ctx.font = `400 76px ${serif}`;
      ctx.fillStyle = "rgba(212, 163, 89, 0.28)";
      ctx.fillText("“", textCenterX, stampY + 72);

      // Safe verse zone: generous bottom clearance so pen & inkwell NEVER collide with text
      const verseZoneTop = stampY + 104;
      const bottomMetaClearance = isStory ? 320 : 272;
      const verseZoneBottom = pageH / 2 - bottomMetaClearance;
      const availableVerseHeight = Math.max(210, verseZoneBottom - verseZoneTop);

      let fontSize = isStory ? 42 : 36;
      let wrappedLines: string[] = [];
      let lineHeight = fontSize * 1.65;

      while (fontSize >= 22) {
        ctx.font = `400 ${fontSize}px ${serif}`;
        lineHeight = Math.round(fontSize * 1.64);
        wrappedLines = [];
        for (const verse of selectedVerses) {
          wrappedLines.push(...wrapCanvasText(ctx, verse, maxTextWidth));
        }
        if (wrappedLines.length * lineHeight <= availableVerseHeight) {
          break;
        }
        fontSize -= 2;
      }

      const verseBlockH = wrappedLines.length * lineHeight;
      const verseStartY =
        verseZoneTop +
        Math.max(0, (availableVerseHeight - verseBlockH) / 2) +
        lineHeight / 2;

      ctx.font = `400 ${fontSize}px ${serif}`;
      ctx.fillStyle = "#EDE7DB";
      wrappedLines.forEach((line, i) => {
        ctx.fillText(line, textCenterX, verseStartY + i * lineHeight);
      });

      // Bottom Title, Author & Signature (comfortably clear of bottom-left inkwell & bottom-right pen)
      const dividerY = pageH / 2 - (isStory ? 256 : 222);
      ctx.fillStyle = "rgba(212, 163, 89, 0.55)";
      ctx.fillRect(textCenterX - 38, dividerY, 76, 1.5);

      let titleFontSize = 30;
      const maxTitleWidth = pageW - 260;
      while (titleFontSize > 21) {
        ctx.font = `500 ${titleFontSize}px ${serif}`;
        if (ctx.measureText(title).width <= maxTitleWidth) break;
        titleFontSize -= 1;
      }
      ctx.fillStyle = "#EDE7DB";
      ctx.fillText(title, textCenterX, dividerY + 40);

      ctx.font = `400 20px ${mono}`;
      ctx.fillStyle = "#D4A359";
      ctx.fillText(author, textCenterX, dividerY + 76);

      ctx.font = `400 17px ${mono}`;
      ctx.fillStyle = "#8E929B";
      ctx.fillText(
        "— 02.17 DEFTERİ",
        textCenterX,
        pageH / 2 - (isStory ? 84 : 72)
      );

      ctx.restore(); // end clip

      // Main page subtle border
      roundedRectPath(ctx, -pageW / 2, -pageH / 2, pageW, pageH, 10);
      ctx.strokeStyle = "#1F242D";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore(); // exit tilted page transform

      // 3. Foreground Desk Objects (Inkwell bottom-left, Fountain Pen bottom-right)
      drawInkwell(
        ctx,
        width * 0.138,
        height * (isStory ? 0.885 : 0.878),
        isStory ? 1.04 : 0.9,
        mono
      );

      drawFountainPen(
        ctx,
        width * (isStory ? 0.825 : 0.842),
        height * (isStory ? 0.874 : 0.878),
        isStory ? 1.02 : 0.88
      );
    };

    drawPoster();

    return () => {
      cancelled = true;
    };
  }, [open, format, cardStyle, selectedVerses, title, author, stamp]);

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
        const styleTag = cardStyle === "desk" ? "defter-masasi" : "sade";
        const suffix = format === "story" ? "hikaye-9x16" : "gonderi-4x5";
        a.href = url;
        a.download = `0217-${safeName}-${styleTag}-${suffix}.png`;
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
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#1F242D] bg-[#13161C] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]"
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
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Style & Format Selectors */}
            <div className="space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] tracking-[0.18em] text-[#8E929B] uppercase">
                  <Layers className="h-3.5 w-3.5 text-[#D4A359]" />
                  <span>Tasarım</span>
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        id: "desk",
                        label: "Defter Masası",
                        sub: "Defter, kalem & hokka",
                      },
                      {
                        id: "minimal",
                        label: "Sade Çerçeve",
                        sub: "Minimalist gece kartı",
                      },
                    ] as const
                  ).map((item) => {
                    const active = cardStyle === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCardStyle(item.id)}
                        className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? "border-[#D4A359] bg-[#D4A359]/12 text-[#D4A359]"
                            : "border-[#1F242D] bg-[#0B0D10] text-[#8E929B] hover:border-[#8E929B]/40 hover:text-[#EDE7DB]"
                        }`}
                      >
                        <p className="font-mono text-xs font-medium">
                          {item.label}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] opacity-75">
                          {item.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-[11px] tracking-[0.18em] text-[#8E929B] uppercase">
                  Boyut Seçimi
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["post", "story"] as const).map((key) => {
                    const active = format === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFormat(key)}
                        className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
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
            </div>

            {/* Verse Selector */}
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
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

              <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-[#1F242D] bg-[#0B0D10] p-2.5 lg:max-h-64">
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
              className={`max-h-[62vh] w-auto rounded-lg border border-[#1F242D] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ${
                format === "story" ? "aspect-[9/16]" : "aspect-[4/5]"
              }`}
            />
            <p className="mt-3 font-mono text-[10px] tracking-wider text-[#8E929B]">
              {cardStyle === "desk" ? "Defter Masası" : "Sade Çerçeve"} &middot;{" "}
              Yüksek çözünürlüklü PNG ({FORMATS[format].sub} px)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
