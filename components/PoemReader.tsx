"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Flame,
  Image as ImageIcon,
  Link2,
  Maximize2,
  MessageSquarePlus,
  Minimize2,
  Plus,
  User,
} from "lucide-react";
import { LineNotesDrawer } from "@/components/LineNotesDrawer";
import { NightAmbienceControl } from "@/components/NightAmbienceControl";
import { PoemAudioPlayer } from "@/components/PoemAudioPlayer";
import { PoemCardModal } from "@/components/PoemCardModal";
import { PoemWorkshop, type WorkshopUser } from "@/components/PoemWorkshop";
import type { DizeNotu, IlhamCagrisi, Siir, SiirKatki } from "@/lib/types";
import { formatStamp } from "@/lib/utils";

interface PoemReaderProps {
  siir: Siir;
  initialKatkilar: SiirKatki[];
  initialDizeNotlari: DizeNotu[];
  linkedIlham?: IlhamCagrisi | null;
  currentUser: WorkshopUser | null;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function PoemReader({
  siir,
  initialKatkilar,
  initialDizeNotlari,
  linkedIlham = null,
  currentUser,
}: PoemReaderProps) {
  const [focusMode, setFocusMode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedVerses, setCopiedVerses] = useState(false);
  const [cardModalOpen, setCardModalOpen] = useState(false);

  // Line-by-line workshop notes state
  const [dizeNotlari, setDizeNotlari] =
    useState<DizeNotu[]>(initialDizeNotlari);
  const [activeLine, setActiveLine] = useState<{
    dizeNo: number;
    text: string;
  } | null>(null);

  const parsedLines = useMemo(() => {
    const rawLines = siir.icerik.replace(/\r\n/g, "\n").split("\n");
    const items: Array<
      | { key: string; empty: true; dizeNo: null; text: string }
      | { key: string; empty: false; dizeNo: number; text: string }
    > = [];
    let verseCounter = 0;

    for (let idx = 0; idx < rawLines.length; idx++) {
      const line = rawLines[idx];
      if (!line.trim()) {
        items.push({
          key: `empty-${idx}`,
          empty: true,
          dizeNo: null,
          text: "",
        });
      } else {
        verseCounter += 1;
        items.push({
          key: `verse-${verseCounter}`,
          empty: false,
          dizeNo: verseCounter,
          text: line,
        });
      }
    }
    return items;
  }, [siir.icerik]);

  const notesByLine = useMemo(() => {
    const map = new Map<number, DizeNotu[]>();
    for (const note of dizeNotlari) {
      const existing = map.get(note.dize_no) ?? [];
      existing.push(note);
      map.set(note.dize_no, existing);
    }
    return map;
  }, [dizeNotlari]);

  useEffect(() => {
    const root = document.documentElement;
    if (focusMode) {
      root.dataset.focusMode = "true";
    } else {
      delete root.dataset.focusMode;
    }
    return () => {
      delete root.dataset.focusMode;
    };
  }, [focusMode]);

  useEffect(() => {
    if (!focusMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFocusMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusMode]);

  const handleCopyLink = async () => {
    const url = window.location.href;
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleCopyVerses = async () => {
    const authorSignature =
      siir.tur === "amator" && siir.yazar_adi
        ? `— ${siir.yazar_adi} • 02.17 Defteri`
        : "— 02.17 Defteri";
    const signedText = `${siir.icerik.trim()}\n\n${authorSignature}`;
    const ok = await copyTextToClipboard(signedText);
    if (ok) {
      setCopiedVerses(true);
      window.setTimeout(() => setCopiedVerses(false), 2200);
    }
  };

  const tags = (siir.etiketler ?? []).filter(Boolean);
  const hasNote = Boolean(siir.defter_notu?.trim());
  const backHref =
    siir.tur === "amator" ? "/amator-siirler" : "/benim-siirlerim";
  const backLabel =
    siir.tur === "amator" ? "Dizelerde Yeni Kaybolanlara Dön" : "Şiirlerime Dön";

  return (
    <div
      className={`relative mx-auto max-w-4xl px-6 transition-all duration-300 lg:px-10 ${
        focusMode ? "py-16 sm:py-24" : "py-10 sm:py-16"
      }`}
    >
      {/* Top Bar: Back link + Right Controls (Night Ambience + Focus Mode) */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        {!focusMode ? (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>
        ) : (
          <span className="font-mono text-[11px] tracking-[0.22em] text-[#8E929B]/55">
            {siir.yazim_saati || "02.17"}
          </span>
        )}

        <div className="flex items-center gap-2.5">
          <NightAmbienceControl />

          <button
            type="button"
            onClick={() => {
              setFocusMode((prev) => {
                const next = !prev;
                if (next) setActiveLine(null);
                return next;
              });
            }}
            aria-pressed={focusMode}
            title={
              focusMode
                ? "Odak Modundan Çık (Esc)"
                : "Odak Modu — Menüyü, çerçeveyi, alt bilgiyi ve atölyeyi gizle"
            }
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] transition-all ${
              focusMode
                ? "border-[#D4A359]/60 bg-[#D4A359]/12 text-[#D4A359] hover:border-[#D4A359]"
                : "border-[#1F242D] bg-[#13161C] text-[#8E929B] hover:border-[#D4A359]/50 hover:text-[#EDE7DB]"
            }`}
          >
            {focusMode ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Odaktan Çık</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Odak Modu</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preview banner for non-published poems */}
      {siir.durum !== "yayinda" && !focusMode && (
        <div className="mx-auto mb-8 max-w-3xl rounded-lg border border-[#D4A359]/35 bg-[#D4A359]/10 px-4 py-2.5 text-center font-mono text-xs text-[#D4A359]">
          {siir.durum === "onay_bekliyor"
            ? "Bu şiir şu anda editör onayı bekliyor. Yalnızca şair ve yönetici önizleyebilir."
            : "Bu şiir taslak durumunda. Yalnızca şair ve yönetici görüntüleyebilir."}
        </div>
      )}

      {/* Elevated "Defter Sayfası" Reading Frame */}
      <article
        className={`relative mx-auto max-w-3xl overflow-hidden transition-all duration-300 ${
          focusMode
            ? "rounded-none border border-transparent bg-transparent px-2 py-6 shadow-none sm:px-6"
            : "notebook-page-lines rounded-2xl border border-[#1F242D] bg-[#13161C] px-7 py-12 shadow-[0_30px_80px_-28px_rgba(0,0,0,0.92)] sm:px-16 sm:py-16"
        }`}
      >
        {/* Classic notebook vertical margin rule (hidden in Focus Mode) */}
        {!focusMode && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4A359]/55 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3.5 w-px bg-gradient-to-b from-[#9E4A47]/45 via-[#D4A359]/45 to-[#9E4A47]/35 sm:left-8"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[18px] w-px bg-[#D4A359]/12 sm:left-[36px]"
            />
          </>
        )}

        <header className="relative text-center">
          <p className="font-mono text-xs tracking-[0.14em] text-[#8E929B]">
            {formatStamp(siir.yazim_saati, siir.created_at, siir.mekan)}
          </p>
          <h1 className="mt-4 text-3xl font-medium tracking-tight text-[#EDE7DB] sm:text-4xl">
            {siir.baslik}
          </h1>

          {siir.yazar_adi && (
            <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-[#D4A359]">
              <User className="h-3.5 w-3.5" />
              <span>{siir.yazar_adi}</span>
              {siir.tur === "amator" && (
                <span className="text-[#8E929B]">
                  &middot; Dizelerde Yeni Kaybolanlar
                </span>
              )}
            </p>
          )}

          {linkedIlham && !focusMode && (
            <div className="mt-3">
              <Link
                href="/ilham"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A359]/35 bg-[#D4A359]/10 px-3 py-1 font-mono text-[10px] tracking-wider text-[#D4A359] transition-colors hover:border-[#D4A359]"
              >
                <Flame className="h-3 w-3" />
                <span>İlham Çağrısı: {linkedIlham.baslik}</span>
              </Link>
            </div>
          )}

          {/* Şairin Sesinden Dinle (Custom Audio Player) */}
          {siir.ses_url && (
            <PoemAudioPlayer src={siir.ses_url} authorName={siir.yazar_adi} />
          )}

          <div
            className="mx-auto mt-6 h-px w-12 bg-[#D4A359]/55"
            aria-hidden="true"
          />

          {!focusMode && (
            <p className="mt-4 font-mono text-[10px] tracking-wider text-[#8E929B]/75">
              Herhangi bir dizeye tıklayarak satır içi atölye notu
              bırakabilirsiniz
            </p>
          )}
        </header>

        {/* Line-by-Line Centered Verses with Inline Workshop Note Triggers */}
        <div className="relative mx-auto mt-8 max-w-xl text-center">
          <div className="space-y-1">
            {parsedLines.map((line) => {
              if (line.empty) {
                return <div key={line.key} className="h-5" aria-hidden="true" />;
              }

              const dizeNo = line.dizeNo!;
              const lineNotes = notesByLine.get(dizeNo) ?? [];
              const noteCount = lineNotes.length;
              const isSelected = activeLine?.dizeNo === dizeNo;

              if (focusMode) {
                return (
                  <p
                    key={line.key}
                    className="text-lg leading-relaxed text-[#EDE7DB] sm:text-[19px] sm:leading-[1.95]"
                  >
                    {line.text}
                  </p>
                );
              }

              return (
                <div
                  key={line.key}
                  className={`group relative rounded-lg px-3 py-0.5 transition-colors sm:px-10 ${
                    isSelected
                      ? "bg-[#D4A359]/10"
                      : "hover:bg-[#EDE7DB]/[0.035]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveLine({ dizeNo, text: line.text.trim() })
                    }
                    className="w-full cursor-pointer text-center text-lg leading-relaxed text-[#EDE7DB] sm:text-[19px] sm:leading-[1.95]"
                  >
                    {line.text}
                  </button>

                  {/* Right inline "+ Not" trigger & amber note counter */}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveLine({ dizeNo, text: line.text.trim() })
                    }
                    aria-label={
                      noteCount > 0
                        ? `${dizeNo}. dize için ${noteCount} notu görüntüle`
                        : `${dizeNo}. dizeye not ekle`
                    }
                    className={`absolute right-1 top-1/2 -translate-y-1/2 inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] transition-all ${
                      noteCount > 0
                        ? "border-[#D4A359]/55 bg-[#D4A359]/15 text-[#D4A359] opacity-100"
                        : "border-[#1F242D] bg-[#0B0D10]/90 text-[#8E929B] opacity-0 group-hover:opacity-100 hover:border-[#D4A359]/60 hover:text-[#D4A359] focus:opacity-100"
                    }`}
                  >
                    {noteCount > 0 ? (
                      <>
                        <MessageSquarePlus className="h-2.5 w-2.5" />
                        <span>{noteCount}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-2.5 w-2.5" />
                        <span className="hidden sm:inline">Not</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 02.17 Notu */}
        {hasNote && (
          <aside
            aria-label="02.17 Notu"
            className="relative mx-auto mt-14 max-w-xl rounded-lg border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#0B0D10]/75 px-6 py-5 text-left"
          >
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
              02.17 Notu
            </p>
            <p className="mt-2.5 whitespace-pre-line text-sm italic leading-relaxed text-[#EDE7DB]/85">
              {siir.defter_notu}
            </p>
          </aside>
        )}

        {/* Tags & Copy / Card Actions */}
        {!focusMode && (
          <footer className="relative mt-12 border-t border-[#1F242D] pt-7">
            {tags.length > 0 && (
              <div className="mb-6 flex flex-wrap justify-center gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#1F242D] bg-[#0B0D10]/75 px-3 py-0.5 font-mono text-[11px] text-[#8E929B]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setCardModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D4A359]/45 bg-[#D4A359]/10 px-4 py-2 font-mono text-xs text-[#D4A359] transition-colors hover:border-[#D4A359] hover:bg-[#D4A359]/20"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Karta Dönüştür</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs text-[#EDE7DB]/90 transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#D4A359]" />
                    <span className="text-[#D4A359]">Bağlantı Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-[#8E929B]" />
                    <span>Bağlantıyı Kopyala</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyVerses}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs text-[#EDE7DB]/90 transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
              >
                {copiedVerses ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#D4A359]" />
                    <span className="text-[#D4A359]">Dizeler Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#8E929B]" />
                    <span>Dizeleri Kopyala</span>
                  </>
                )}
              </button>
            </div>
          </footer>
        )}
      </article>

      {/* Şiir Atölyesi & Okur Katkıları (Hidden in Focus Mode) */}
      {!focusMode && (
        <PoemWorkshop
          siir={siir}
          initialKatkilar={initialKatkilar}
          currentUser={currentUser}
        />
      )}

      {/* Instagram Poem Card Modal */}
      <PoemCardModal
        open={cardModalOpen}
        onClose={() => setCardModalOpen(false)}
        title={siir.baslik}
        author={siir.yazar_adi || "02.17"}
        content={siir.icerik}
        stamp={formatStamp(siir.yazim_saati, siir.created_at, siir.mekan)}
        filePrefix={siir.slug}
      />

      {/* Line-by-Line Workshop Notes Drawer */}
      <LineNotesDrawer
        open={Boolean(activeLine) && !focusMode}
        onClose={() => setActiveLine(null)}
        siirId={siir.id}
        siirSlug={siir.slug}
        dizeNo={activeLine?.dizeNo ?? null}
        dizeText={activeLine?.text ?? ""}
        notes={
          activeLine ? (notesByLine.get(activeLine.dizeNo) ?? []) : []
        }
        currentUser={currentUser}
        onNoteAdded={(newNote) =>
          setDizeNotlari((prev) => [newNote, ...prev])
        }
        onNoteDeleted={(noteId) =>
          setDizeNotlari((prev) => prev.filter((item) => item.id !== noteId))
        }
      />
    </div>
  );
}
