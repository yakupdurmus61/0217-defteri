"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Feather, Search, Sparkles, User, X } from "lucide-react";
import type { Siir } from "@/lib/types";
import { formatStamp, getVersePreview, normalizeTurkish } from "@/lib/utils";

interface PoemCollectionViewProps {
  siirler: Siir[];
  featuredSiir?: Siir | null;
  eyebrow: string;
  title: string;
  subtitle: string;
  showAuthor?: boolean;
  showInviteBanner?: boolean;
  emptyTitle: string;
  emptySubtitle: string;
}

export function PoemCollectionView({
  siirler,
  featuredSiir = null,
  eyebrow,
  title,
  subtitle,
  showAuthor = false,
  showInviteBanner = false,
  emptyTitle,
  emptySubtitle,
}: PoemCollectionViewProps) {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const tagMap = new Map<string, string>();
    for (const siir of siirler) {
      for (const tag of siir.etiketler ?? []) {
        const cleaned = tag.trim();
        if (!cleaned) continue;
        const key = normalizeTurkish(cleaned);
        if (!tagMap.has(key)) {
          tagMap.set(key, cleaned);
        }
      }
    }
    return Array.from(tagMap.values()).sort((a, b) =>
      a.localeCompare(b, "tr-TR")
    );
  }, [siirler]);

  const filteredSiirler = useMemo(() => {
    const normalizedQuery = normalizeTurkish(query);
    const normalizedSelectedTag = selectedTag
      ? normalizeTurkish(selectedTag)
      : null;

    return siirler.filter((siir) => {
      if (normalizedSelectedTag) {
        const tags = (siir.etiketler ?? []).map(normalizeTurkish);
        if (!tags.includes(normalizedSelectedTag)) {
          return false;
        }
      }

      if (normalizedQuery) {
        const matchTitle = normalizeTurkish(siir.baslik).includes(
          normalizedQuery
        );
        const matchContent = normalizeTurkish(siir.icerik).includes(
          normalizedQuery
        );
        const matchAuthor =
          showAuthor &&
          siir.yazar_adi &&
          normalizeTurkish(siir.yazar_adi).includes(normalizedQuery);
        return Boolean(matchTitle || matchContent || matchAuthor);
      }

      return true;
    });
  }, [siirler, query, selectedTag, showAuthor]);

  const isFiltering = Boolean(query.trim() || selectedTag);

  return (
    <div className="mx-auto max-w-7xl px-6 pb-14 pt-12 sm:pt-16 lg:px-10">
      {/* Header */}
      <section className="mb-12 flex flex-col justify-between gap-6 border-b border-[#1F242D] pb-9 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="mb-2.5 font-mono text-[11px] tracking-[0.26em] text-[#D4A359] uppercase">
            {eyebrow}
          </p>
          <h1 className="text-3xl font-medium tracking-tight text-[#EDE7DB] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3.5 text-base italic leading-relaxed text-[#8E929B]">
            {subtitle}
          </p>
        </div>

        {/* Search Input aligned cleanly in header bar on wide screens */}
        <div className="relative w-full lg:w-80">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E929B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              showAuthor
                ? "Başlık, dize veya mahlas ara..."
                : "Başlık veya dize içinde ara..."
            }
            aria-label="Şiirlerde ara"
            className="w-full rounded-lg border border-[#1F242D] bg-[#13161C]/90 py-3 pl-11 pr-10 font-serif text-sm text-[#EDE7DB] placeholder:italic placeholder:text-[#8E929B]/75 transition-colors focus:border-[#D4A359]/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Aramayı temizle"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Amateur Poet Invitation Banner */}
      {showInviteBanner && (
        <section
          aria-label="Şiir yayımlama çağrısı"
          className="relative mb-12 overflow-hidden rounded-2xl border border-[#D4A359]/35 border-l-2 border-l-[#D4A359] bg-[#13161C]/90 p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                <Feather className="h-3.5 w-3.5" />
                Açık Şiir Atölyesi
              </p>
              <h2 className="mt-2 text-2xl font-medium text-[#EDE7DB]">
                Sen de Şiirini Yayımla
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#8E929B]">
                Kendi mahlasınla dizelerini 02.17 Defteri’ne gönder; editör
                onayından sonra okurlarla buluşsun, şiirinin altında yeni dize
                önerileri ve yapıcı eleştiriler biriksin.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/siir-gonder"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
              >
                <Feather className="h-3.5 w-3.5" />
                <span>Şiir Gönder</span>
              </Link>
              <Link
                href="/kayit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-xs tracking-wider text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
              >
                <span>Kayıt Ol</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Featured Spotlight */}
      {featuredSiir && !isFiltering && (
        <section className="mb-12" aria-label="Öne çıkan şiir">
          <Link
            href={`/siir/${featuredSiir.slug}`}
            className="group relative block overflow-hidden rounded-2xl border border-[#D4A359]/30 border-l-2 border-l-[#D4A359] bg-[#13161C]/95 p-7 transition-all duration-300 hover:border-[#D4A359]/65 hover:shadow-[0_0_32px_rgba(212,163,89,0.1)] sm:p-9"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.2em] text-[#D4A359] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Öne Çıkan
              </span>
              <span className="font-mono text-xs text-[#8E929B]">
                {formatStamp(
                  featuredSiir.yazim_saati,
                  featuredSiir.created_at,
                  featuredSiir.mekan
                )}
              </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-medium tracking-tight text-[#EDE7DB] transition-colors group-hover:text-[#D4A359] sm:text-3xl">
                  {featuredSiir.baslik}
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(featuredSiir.etiketler ?? []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#1F242D] bg-[#0B0D10]/70 px-2.5 py-0.5 font-mono text-[11px] text-[#8E929B]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 lg:border-l lg:border-[#1F242D] lg:pl-8">
                {(() => {
                  const preview = getVersePreview(featuredSiir.icerik, 4);
                  return (
                    <p className="whitespace-pre-line text-base leading-relaxed text-[#EDE7DB]/85">
                      {preview.text}
                      {preview.truncated ? "\n…" : ""}
                    </p>
                  );
                })()}
                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-[#D4A359]">
                  Şiiri Oku
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Tag Filter Pills */}
      {allTags.length > 0 && (
        <section className="mb-8" aria-label="Etiket filtresi">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] tracking-wide transition-colors ${
                selectedTag === null
                  ? "border-[#D4A359] bg-[#D4A359]/12 text-[#D4A359]"
                  : "border-[#1F242D] bg-[#13161C] text-[#8E929B] hover:border-[#8E929B]/50 hover:text-[#EDE7DB]"
              }`}
            >
              Tümü
            </button>
            {allTags.map((tag) => {
              const active =
                selectedTag !== null &&
                normalizeTurkish(selectedTag) === normalizeTurkish(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] tracking-wide transition-colors ${
                    active
                      ? "border-[#D4A359] bg-[#D4A359]/12 text-[#D4A359]"
                      : "border-[#1F242D] bg-[#13161C] text-[#8E929B] hover:border-[#8E929B]/50 hover:text-[#EDE7DB]"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Poem Grid */}
      <section aria-label="Şiir listesi">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-mono text-xs tracking-[0.2em] text-[#8E929B] uppercase">
            {isFiltering
              ? `Eşleşen Şiirler (${filteredSiirler.length})`
              : `Yayımlanan Şiirler (${filteredSiirler.length})`}
          </h2>
          {isFiltering && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedTag(null);
              }}
              className="cursor-pointer font-mono text-[11px] text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
            >
              Filtreyi sıfırla
            </button>
          )}
        </div>

        {filteredSiirler.length === 0 ? (
          <div className="rounded-xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
            <p className="text-lg italic text-[#EDE7DB]/85">
              {siirler.length === 0
                ? emptyTitle
                : "Bu aramaya düşen bir dize bulunamadı."}
            </p>
            <p className="mt-2 font-mono text-xs text-[#8E929B]">
              {siirler.length === 0
                ? emptySubtitle
                : "Farklı bir kelime ya da etiket deneyebilirsiniz."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredSiirler.map((siir) => {
              const preview = getVersePreview(siir.icerik, 4);
              const tags = (siir.etiketler ?? []).filter(Boolean);

              return (
                <article
                  key={siir.id}
                  className="group flex flex-col rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/40 bg-[#13161C]/90 transition-all duration-300 hover:border-[#D4A359]/55 hover:border-l-[#D4A359] hover:shadow-[0_0_28px_rgba(212,163,89,0.08)]"
                >
                  <Link
                    href={`/siir/${siir.slug}`}
                    className="flex h-full flex-col justify-between p-6"
                  >
                    <div>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-[#8E929B]">
                          {formatStamp(
                            siir.yazim_saati,
                            siir.created_at,
                            siir.mekan
                          )}
                        </span>
                        {showAuthor && siir.yazar_adi && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/30 bg-[#D4A359]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#D4A359]">
                            <User className="h-3 w-3" />
                            {siir.yazar_adi}
                          </span>
                        )}
                        {!showAuthor && siir.one_cikan && (
                          <span className="font-mono text-[10px] tracking-[0.16em] text-[#D4A359]/90 uppercase">
                            ● Öne Çıkan
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-medium tracking-tight text-[#EDE7DB] transition-colors group-hover:text-[#D4A359]">
                        {siir.baslik}
                      </h3>

                      <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/80">
                        {preview.text}
                        {preview.truncated ? "\n…" : ""}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1F242D]/80 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[#1F242D] bg-[#0B0D10]/70 px-2 py-0.5 font-mono text-[10px] text-[#8E929B]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-[#8E929B] transition-colors group-hover:text-[#D4A359]">
                        Oku &amp; Atölye &rarr;
                      </span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
