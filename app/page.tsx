import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Feather,
  Flame,
  MessageSquareQuote,
  Sparkles,
  User,
} from "lucide-react";
import { DailyMasterQuote } from "@/components/DailyMasterQuote";
import { createClient } from "@/lib/supabase/server";
import type { IlhamCagrisi, Siir, UstaSiir } from "@/lib/types";
import {
  formatStamp,
  getIstanbulDayInfo,
  getVersePreview,
} from "@/lib/utils";

async function HomeShowcase() {
  const supabase = await createClient();

  const [ustaRes, featuredRes, benimRes, amatorRes, ilhamRes] =
    await Promise.all([
      supabase
        .from("usta_siirler")
        .select("*")
        .order("sira_no", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true }),
      supabase
        .from("siirler")
        .select("*")
        .eq("durum", "yayinda")
        .eq("one_cikan", true)
        .order("created_at", { ascending: false })
        .limit(1),
      supabase
        .from("siirler")
        .select("*")
        .eq("tur", "benim")
        .eq("durum", "yayinda")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("siirler")
        .select("*")
        .eq("tur", "amator")
        .eq("durum", "yayinda")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("ilham_cagrilari")
        .select("*")
        .eq("aktif", true)
        .order("created_at", { ascending: false })
        .limit(1),
    ]);

  const ustaSiirler: UstaSiir[] = (ustaRes.data as UstaSiir[] | null) ?? [];
  const benimSiirler: Siir[] = (benimRes.data as Siir[] | null) ?? [];
  const amatorSiirler: Siir[] = (amatorRes.data as Siir[] | null) ?? [];
  const featuredSiir: Siir | null =
    ((featuredRes.data as Siir[] | null) ?? [])[0] ?? benimSiirler[0] ?? null;
  const activeIlham: IlhamCagrisi | null =
    ((ilhamRes.data as IlhamCagrisi[] | null) ?? [])[0] ?? null;

  const { dayIndex, formattedDate } = getIstanbulDayInfo();
  const todayQuote: UstaSiir | null =
    ustaSiirler.length > 0
      ? ustaSiirler[
          ((dayIndex % ustaSiirler.length) + ustaSiirler.length) %
            ustaSiirler.length
        ]
      : null;

  return (
    <div className="mx-auto max-w-7xl px-6 pb-14 pt-12 sm:pt-16 lg:px-10">
      {/* 2-Column Hero: Left Manifesto / Right Featured Poem */}
      <section
        aria-label="02.17 Defteri Açılış ve Öne Çıkan Şiir"
        className="mb-20 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
      >
        {/* Left: Manifesto & Platform Purpose */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1F242D] bg-[#13161C]/85 p-8 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.85)] sm:p-10 lg:col-span-7 lg:p-12">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#D4A359]/60 via-[#D4A359]/20 to-transparent"
            aria-hidden="true"
          />

          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.26em] text-[#D4A359] uppercase">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#D4A359] shadow-[0_0_8px_rgba(212,163,89,0.8)]"
                aria-hidden="true"
              />
              Gece Yarısı Defteri &middot; Şiir Atölyesi
            </p>
            <h1 className="mt-4 text-4xl font-medium tracking-tight text-[#EDE7DB] sm:text-5xl">
              02.17 Defteri
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-[1.9] text-[#EDE7DB]/85 sm:text-[17px]">
              Gecenin en duru saatinde kâğıda düşen kişisel dizelerle yeni
              kalemleri aynı masada buluşturan sessiz bir edebiyat atölyesi.
              Burada şiirler yalnızca okunmaz; okurlar alternatif devam dizeleri
              yazar, beğendikleri ve geliştirilebilecek yönleri paylaşır.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/benim-siirlerim"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Şiirlerim</span>
              </Link>
              <Link
                href="/amator-siirler"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4A359]/50 bg-[#0B0D10]/90 px-5 py-2.5 font-mono text-xs tracking-wider text-[#D4A359] uppercase transition-colors hover:border-[#D4A359] hover:text-[#EDE7DB]"
              >
                <Feather className="h-3.5 w-3.5" />
                <span>Dizelerde Yeni Kaybolanlar</span>
              </Link>
              <Link
                href="/manifesto"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 font-mono text-xs tracking-wider text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
              >
                <span>Neden 02.17?</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 3 Quiet Pillars */}
          <div className="mt-10 grid gap-4 border-t border-[#1F242D] pt-7 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
                01 &middot; Kişisel Defter
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8E929B]">
                02.17 saat damgasıyla saklanan gece yarısı dizeleri ve sayfa
                kenarı notları.
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
                02 &middot; Açık Sahne
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8E929B]">
                Yeni kalemlerin kendi mahlaslarıyla dizelerini okurla
                buluşturduğu sakin alan.
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
                03 &middot; Şiir Atölyesi
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8E929B]">
                Her şiirin altında alternatif devam dizeleri ve yapıcı okur
                değerlendirmeleri.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Featured Poem Notebook Card */}
        <div className="lg:col-span-5">
          {featuredSiir ? (
            <Link
              href={`/siir/${featuredSiir.slug}`}
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#D4A359]/30 border-l-2 border-l-[#D4A359] bg-[#13161C]/95 p-8 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.85)] transition-all duration-300 hover:border-[#D4A359]/65 hover:shadow-[0_0_36px_rgba(212,163,89,0.12)] sm:p-10"
            >
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#D4A359]/[0.07] blur-3xl transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />

              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    Öne Çıkan Şiir
                  </span>
                  <span className="font-mono text-[11px] text-[#8E929B]">
                    {formatStamp(
                      featuredSiir.yazim_saati,
                      featuredSiir.created_at,
                      featuredSiir.mekan
                    )}
                  </span>
                </div>

                <h2 className="text-2xl font-medium tracking-tight text-[#EDE7DB] transition-colors group-hover:text-[#D4A359] sm:text-3xl">
                  {featuredSiir.baslik}
                </h2>

                <div
                  className="mt-4 h-px w-10 bg-[#D4A359]/50"
                  aria-hidden="true"
                />

                {(() => {
                  const preview = getVersePreview(featuredSiir.icerik, 6);
                  return (
                    <p className="mt-5 whitespace-pre-line text-[15px] leading-[1.85] text-[#EDE7DB]/85 sm:text-base">
                      {preview.text}
                      {preview.truncated ? "\n…" : ""}
                    </p>
                  );
                })()}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#1F242D] pt-5">
                <div className="flex flex-wrap gap-1.5">
                  {(featuredSiir.etiketler ?? []).slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#1F242D] bg-[#0B0D10]/80 px-2.5 py-0.5 font-mono text-[10px] text-[#8E929B]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-[#D4A359]">
                  Şiiri Oku
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/40 bg-[#13161C]/90 p-10 text-center">
              <Sparkles className="h-6 w-6 text-[#D4A359]/70" />
              <p className="mt-4 text-lg italic text-[#EDE7DB]/85">
                Gece lambası yanıyor, ilk öne çıkan dize bekleniyor.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Haftalık 02.17 İlham Dizesi Davet Şeridi */}
      {activeIlham && (
        <section
          aria-label="Haftalık İlham Çağrısı"
          className="relative mb-16 overflow-hidden rounded-2xl border border-[#D4A359]/35 border-l-2 border-l-[#D4A359] bg-gradient-to-r from-[#13161C]/95 via-[#151820]/95 to-[#13161C]/95 px-6 py-6 sm:px-9 sm:py-7"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.22em] text-[#D4A359] uppercase">
                  <Flame className="h-3.5 w-3.5" />
                  Haftalık 02.17 İlham Dizesi
                </span>
                <span className="text-[#1F242D]">&bull;</span>
                <span className="font-mono text-xs text-[#8E929B]">
                  {activeIlham.baslik}
                </span>
              </div>

              <p className="mt-2.5 whitespace-pre-line font-serif text-base italic leading-relaxed text-[#EDE7DB] sm:text-lg">
                “{activeIlham.ilham_dizesi}”
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href={`/siir-gonder?ilham=${activeIlham.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
              >
                <Feather className="h-3.5 w-3.5" />
                <span>Bu Dizeye Yaz</span>
              </Link>
              <Link
                href="/ilham"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-xs tracking-wider text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
              >
                <span>Çağrıyı İncele</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Günün Usta Seçkisi (Günlük deterministik 1 alıntı + Arşiv Modalı) */}
      <DailyMasterQuote
        todayQuote={todayQuote}
        allQuotes={ustaSiirler}
        formattedDate={formattedDate}
      />

      {/* Şiirlerim (3-Column Grid) */}
      <section className="mb-20" aria-label="Şiirlerim Vitrini">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
              02.17 Defteri
            </p>
            <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#EDE7DB] sm:text-3xl">
              Şiirlerim
            </h2>
          </div>
          <Link
            href="/benim-siirlerim"
            className="group inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
          >
            <span>Tümünü Gör</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {benimSiirler.length === 0 ? (
          <div className="rounded-xl border border-[#1F242D] bg-[#13161C] p-10 text-center">
            <p className="text-sm italic text-[#8E929B]">
              Henüz yayımlanmış şiir bulunmuyor.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {benimSiirler.map((siir) => {
              const preview = getVersePreview(siir.icerik, 4);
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
                        {siir.one_cikan && (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-wider text-[#D4A359] uppercase">
                            <Sparkles className="h-3 w-3" />
                            Öne Çıkan
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-medium text-[#EDE7DB] transition-colors group-hover:text-[#D4A359]">
                        {siir.baslik}
                      </h3>

                      <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/80">
                        {preview.text}
                        {preview.truncated ? "\n…" : ""}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1F242D]/80 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(siir.etiketler ?? []).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[#1F242D] bg-[#0B0D10]/70 px-2 py-0.5 font-mono text-[10px] text-[#8E929B]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-[#8E929B] transition-colors group-hover:text-[#D4A359]">
                        Oku &rarr;
                      </span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Dizelerde Yeni Kaybolanlar (3-Column Grid) */}
      <section aria-label="Dizelerde Yeni Kaybolanlar Vitrini">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
              Atölye Katılımcıları
            </p>
            <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#EDE7DB] sm:text-3xl">
              Dizelerde Yeni Kaybolanlar
            </h2>
          </div>
          <Link
            href="/amator-siirler"
            className="group inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
          >
            <span>Tümünü Gör</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {amatorSiirler.length === 0 ? (
          <div className="rounded-2xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/50 bg-[#13161C]/90 p-10 text-center">
            <MessageSquareQuote className="mx-auto h-7 w-7 text-[#D4A359]/75" />
            <p className="mt-4 text-xl font-medium text-[#EDE7DB]">
              Dizelerde yeni kaybolanların ilk satırları seni bekliyor
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm italic text-[#8E929B]">
              Kendi mahlasınla kayıt ol, şiirini gönder ve okurlarla aynı gece
              masasında buluş.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/siir-gonder"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
              >
                <Feather className="h-3.5 w-3.5" />
                <span>Şiirini Gönder</span>
              </Link>
              <Link
                href="/kayit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-5 py-2.5 font-mono text-xs tracking-wider text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
              >
                <span>Kayıt Ol</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {amatorSiirler.map((siir) => {
              const preview = getVersePreview(siir.icerik, 4);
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
                        {siir.yazar_adi && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/30 bg-[#D4A359]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#D4A359]">
                            <User className="h-3 w-3" />
                            {siir.yazar_adi}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-medium text-[#EDE7DB] transition-colors group-hover:text-[#D4A359]">
                        {siir.baslik}
                      </h3>

                      <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/80">
                        {preview.text}
                        {preview.truncated ? "\n…" : ""}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1F242D]/80 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(siir.etiketler ?? []).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[#1F242D] bg-[#0B0D10]/70 px-2 py-0.5 font-mono text-[10px] text-[#8E929B]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-[#8E929B] transition-colors group-hover:text-[#D4A359]">
                        Oku &rarr;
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

function HomeFallback() {
  return (
    <div className="mx-auto max-w-7xl px-6 pb-14 pt-12 sm:pt-16 lg:px-10">
      <div className="mb-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="h-80 rounded-2xl border border-[#1F242D] bg-[#13161C]/70 lg:col-span-7" />
        <div className="h-80 rounded-2xl border border-[#1F242D] bg-[#13161C]/70 lg:col-span-5" />
      </div>
      <div className="mb-16 h-60 rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-56 rounded-xl border border-[#1F242D] bg-[#13161C]/70"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeShowcase />
    </Suspense>
  );
}
