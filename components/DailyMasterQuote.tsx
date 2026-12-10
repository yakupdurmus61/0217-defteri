"use client";

import { useEffect, useState } from "react";
import { BookMarked, Check, Copy, Image as ImageIcon, Sparkles, X } from "lucide-react";
import { PoemCardModal } from "@/components/PoemCardModal";
import type { UstaSiir } from "@/lib/types";

interface DailyMasterQuoteProps {
  todayQuote: UstaSiir | null;
  allQuotes: UstaSiir[];
  formattedDate: string;
}

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback
    }
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.focus();
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

function formatQuoteForCopy(quote: UstaSiir): string {
  return `“${quote.dizeler.trim()}”\n\n— ${quote.sair_adi}, ${quote.siir_basligi}`;
}

export function DailyMasterQuote({
  todayQuote,
  allQuotes,
  formattedDate,
}: DailyMasterQuoteProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [cardModalOpen, setCardModalOpen] = useState(false);

  useEffect(() => {
    if (!archiveOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setArchiveOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [archiveOpen]);

  const handleCopy = async (quote: UstaSiir) => {
    const ok = await copyText(formatQuoteForCopy(quote));
    if (ok) {
      setCopiedId(quote.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === quote.id ? null : current));
      }, 2200);
    }
  };

  return (
    <section className="mb-20" aria-label="Günün Usta Seçkisi">
      {/* Section Header */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.24em] text-[#D4A359] uppercase">
            Edebiyat Hafızası
          </p>
          <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#EDE7DB] sm:text-3xl">
            Günün Usta Seçkisi
          </h2>
        </div>

        <p className="inline-flex items-center gap-2 rounded-full border border-[#1F242D] bg-[#13161C]/90 px-3.5 py-1.5 font-mono text-xs text-[#8E929B]">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#D4A359]"
            aria-hidden="true"
          />
          <span className="text-[#EDE7DB]/90">{formattedDate}</span>
          <span className="text-[#1F242D]">&bull;</span>
          <span className="text-[#D4A359]">Günlük Seçki</span>
        </p>
      </div>

      {/* Literary Quote Stage */}
      {!todayQuote ? (
        <div className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 p-12 text-center">
          <p className="text-base italic text-[#8E929B]">
            Henüz usta şairlerden seçki eklenmemiş.
          </p>
        </div>
      ) : (
        <article className="relative overflow-hidden rounded-2xl border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#13161C]/95 px-7 py-10 shadow-[0_28px_70px_-32px_rgba(0,0,0,0.9)] sm:px-14 sm:py-14">
          {/* Subtle top sheen and ambient lamp glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#D4A359]/65 via-[#D4A359]/20 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#D4A359]/[0.055] blur-3xl"
          />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:gap-10">
            {/* Large decorative quote mark + vertical amber rule */}
            <div
              aria-hidden="true"
              className="flex shrink-0 items-start gap-4 sm:flex-col sm:items-center"
            >
              <span className="font-serif text-6xl leading-[0.8] text-[#D4A359]/75 select-none sm:text-7xl">
                “
              </span>
              <span className="hidden h-full min-h-20 w-px bg-gradient-to-b from-[#D4A359]/50 to-transparent sm:block" />
            </div>

            {/* Verses & Attribution */}
            <div className="min-w-0 flex-1">
              <blockquote className="whitespace-pre-line font-serif text-lg leading-relaxed text-[#EDE7DB] md:text-xl md:leading-[1.95]">
                {todayQuote.dizeler}
              </blockquote>

              <div className="mt-8 flex flex-col justify-between gap-6 border-t border-[#1F242D] pt-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xl font-medium tracking-tight text-[#EDE7DB]">
                    {todayQuote.sair_adi}
                  </p>
                  <p className="mt-1 font-mono text-xs tracking-wide text-[#D4A359]">
                    {todayQuote.siir_basligi}
                  </p>
                  {todayQuote.not_bilgisi && (
                    <p className="mt-2 font-mono text-[11px] text-[#8E929B]">
                      {todayQuote.not_bilgisi}
                    </p>
                  )}
                </div>

                {/* Bottom-Right Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCardModalOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs text-[#EDE7DB]/90 transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-[#D4A359]" />
                    <span>Karta Dönüştür</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(todayQuote)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs text-[#EDE7DB]/90 transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                  >
                    {copiedId === todayQuote.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#D4A359]" />
                        <span className="text-[#D4A359]">Alıntı Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#8E929B]" />
                        <span>Alıntıyı Kopyala</span>
                      </>
                    )}
                  </button>

                  {allQuotes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setArchiveOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D4A359]/40 bg-[#D4A359]/10 px-4 py-2 font-mono text-xs text-[#D4A359] transition-colors hover:border-[#D4A359] hover:bg-[#D4A359]/20"
                    >
                      <BookMarked className="h-3.5 w-3.5" />
                      <span>Arşivi Gör ({allQuotes.length})</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Instagram Poem Card Modal */}
      {todayQuote && (
        <PoemCardModal
          open={cardModalOpen}
          onClose={() => setCardModalOpen(false)}
          title={todayQuote.siir_basligi}
          author={todayQuote.sair_adi}
          content={todayQuote.dizeler}
          stamp={`${formattedDate} • Günün Seçkisi`}
          filePrefix={`${todayQuote.sair_adi}-${todayQuote.siir_basligi}`}
        />
      )}

      {/* Archive Modal */}
      {archiveOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Usta Şairlerden Seçkiler Arşivi"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setArchiveOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#1F242D] bg-[#13161C] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#1F242D] px-6 py-5 sm:px-8">
              <div>
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#D4A359] uppercase">
                  Edebiyat Hafızası &middot; {allQuotes.length} Seçki
                </p>
                <h3 className="mt-1 text-xl font-medium text-[#EDE7DB] sm:text-2xl">
                  Usta Şairlerden Seçkiler Arşivi
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setArchiveOpen(false)}
                aria-label="Arşivi kapat"
                className="cursor-pointer rounded-lg border border-[#1F242D] bg-[#0B0D10] p-2 text-[#8E929B] transition-colors hover:border-[#8E929B]/50 hover:text-[#EDE7DB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto px-6 py-6 sm:px-8">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {allQuotes.map((quote) => {
                  const isToday = todayQuote?.id === quote.id;
                  const isCopied = copiedId === quote.id;

                  return (
                    <article
                      key={quote.id}
                      className={`flex flex-col justify-between rounded-xl border bg-[#0B0D10]/80 p-5 transition-colors ${
                        isToday
                          ? "border-[#D4A359]/55 border-l-2 border-l-[#D4A359]"
                          : "border-[#1F242D] border-l-2 border-l-[#D4A359]/35"
                      }`}
                    >
                      <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-[#D4A359]">
                            {quote.siir_basligi}
                          </span>
                          {isToday && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/45 bg-[#D4A359]/12 px-2 py-0.5 font-mono text-[10px] text-[#D4A359]">
                              <Sparkles className="h-2.5 w-2.5" />
                              Bugünün Seçkisi
                            </span>
                          )}
                        </div>

                        <p className="whitespace-pre-line text-sm italic leading-relaxed text-[#EDE7DB]/90">
                          “{quote.dizeler}”
                        </p>
                      </div>

                      <footer className="mt-5 flex items-end justify-between gap-3 border-t border-[#1F242D] pt-3.5">
                        <div>
                          <p className="text-sm font-medium text-[#EDE7DB]">
                            {quote.sair_adi}
                          </p>
                          {quote.not_bilgisi && (
                            <p className="mt-0.5 font-mono text-[10px] text-[#8E929B]">
                              {quote.not_bilgisi}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(quote)}
                          title="Alıntıyı kopyala"
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#13161C] px-2.5 py-1.5 font-mono text-[10px] text-[#8E929B] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 text-[#D4A359]" />
                              <span className="text-[#D4A359]">Kopyalandı</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Kopyala</span>
                            </>
                          )}
                        </button>
                      </footer>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
