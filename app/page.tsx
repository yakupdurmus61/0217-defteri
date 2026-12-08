import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Feather,
  MessageSquareQuote,
  Sparkles,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Siir, UstaSiir } from "@/lib/types";
import { formatStamp, getVersePreview } from "@/lib/utils";

async function HomeShowcase() {
  const supabase = await createClient();

  const [ustaRes, benimRes, amatorRes] = await Promise.all([
    supabase
      .from("usta_siirler")
      .select("*")
      .order("sira_no", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true }),
    supabase
      .from("siirler")
      .select("*")
      .eq("tur", "benim")
      .eq("durum", "yayinda")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("siirler")
      .select("*")
      .eq("tur", "amator")
      .eq("durum", "yayinda")
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const ustaSiirler: UstaSiir[] = (ustaRes.data as UstaSiir[] | null) ?? [];
  const benimSiirler: Siir[] = (benimRes.data as Siir[] | null) ?? [];
  const amatorSiirler: Siir[] = (amatorRes.data as Siir[] | null) ?? [];

  return (
    <div className="mx-auto max-w-6xl px-6 pb-12 pt-14 sm:pt-20">
      {/* Opening Manifesto & Platform Purpose */}
      <section className="relative mb-20 overflow-hidden rounded-2xl border border-[#1F242D] bg-[#13161C]/80 px-7 py-12 text-center sm:px-14 sm:py-16">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4A359]/70 to-transparent"
          aria-hidden="true"
        />
        <p className="font-mono text-[11px] tracking-[0.28em] text-[#D4A359] uppercase">
          Gece Yarısı Defteri &middot; Edebiyat ve Şiir Atölyesi
        </p>
        <h1 className="mt-4 text-4xl font-medium tracking-tight text-[#EDE7DB] sm:text-5xl">
          02.17 Defteri
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-[1.9] text-[#EDE7DB]/85 sm:text-lg">
          Gecenin en duru saatinde kâğıda düşen kişisel dizelerle amatör şair
          adaylarının kalemini aynı masada buluşturan sessiz bir edebiyat
          atölyesi. Burada şiirler yalnızca okunmaz; okurlar alternatif devam
          dizeleri yazar, beğendikleri ve eksik gördükleri yerleri paylaşır.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/benim-siirlerim"
            className="inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Şiirlerim</span>
          </Link>
          <Link
            href="/amator-siirler"
            className="inline-flex items-center gap-2 rounded-lg border border-[#D4A359]/50 bg-[#0B0D10] px-5 py-2.5 font-mono text-xs tracking-wider text-[#D4A359] uppercase transition-colors hover:border-[#D4A359] hover:text-[#EDE7DB]"
          >
            <Feather className="h-3.5 w-3.5" />
            <span>Dizelerde Yeni Kaybolanlar</span>
          </Link>
          <Link
            href="/manifesto"
            className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs tracking-wider text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
          >
            <span>Neden 02.17?</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Three subtle pillars */}
        <div className="mx-auto mt-12 grid max-w-4xl gap-4 border-t border-[#1F242D] pt-8 text-left sm:grid-cols-3">
          <div className="rounded-xl border border-[#1F242D]/80 bg-[#0B0D10]/60 p-4">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
              01 &middot; Kişisel Defter
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#8E929B]">
              Gece yarısı 02.17’de kaleme alınmış seçkin dizeler ve sayfa kenarı
              notları.
            </p>
          </div>
          <div className="rounded-xl border border-[#1F242D]/80 bg-[#0B0D10]/60 p-4">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
              02 &middot; Amatör Kalemler
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#8E929B]">
              Şair adaylarının kendi mahlaslarıyla şiir yayımlayıp seslerini
              duyurduğu açık sahne.
            </p>
          </div>
          <div className="rounded-xl border border-[#1F242D]/80 bg-[#0B0D10]/60 p-4">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
              03 &middot; Şiir Atölyesi
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#8E929B]">
              Her şiirin altında alternatif devam dizeleri ve yapıcı okur
              değerlendirmeleri.
            </p>
          </div>
        </div>
      </section>

      {/* Usta Şairlerden Seçkiler */}
      <section className="mb-20" aria-label="Usta Şairlerden Seçkiler">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] text-[#D4A359] uppercase">
              Edebiyat Hafızası
            </p>
            <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#EDE7DB] sm:text-3xl">
              Usta Şairlerden Seçkiler
            </h2>
          </div>
          <p className="font-mono text-xs text-[#8E929B]">
            Kalemimize yön veren dizelerden alıntılar
          </p>
        </div>

        {ustaSiirler.length === 0 ? (
          <div className="rounded-xl border border-[#1F242D] bg-[#13161C] p-10 text-center">
            <p className="text-sm italic text-[#8E929B]">
              Henüz usta şairlerden seçki eklenmemiş.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {ustaSiirler.map((usta) => (
              <article
                key={usta.id}
                className="relative flex flex-col justify-between rounded-xl border border-[#1F242D] bg-[#13161C] p-6 transition-colors hover:border-[#D4A359]/45 sm:p-7"
              >
                <div>
                  <span
                    className="font-serif text-3xl leading-none text-[#D4A359]/55"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <p className="mt-2 whitespace-pre-line text-[15px] italic leading-relaxed text-[#EDE7DB]/90">
                    {usta.dizeler}
                  </p>
                </div>

                <footer className="mt-6 border-t border-[#1F242D] pt-4">
                  <p className="text-base font-medium text-[#EDE7DB]">
                    {usta.sair_adi}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[#D4A359]">
                    {usta.siir_basligi}
                  </p>
                  {usta.not_bilgisi && (
                    <p className="mt-2 font-mono text-[11px] text-[#8E929B]">
                      {usta.not_bilgisi}
                    </p>
                  )}
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Vitrin: Şiirlerim & Dizelerde Yeni Kaybolanlar */}
      <div className="grid gap-12 lg:grid-cols-2">
        {/* Şiirlerim Vitrin */}
        <section aria-label="Şiirlerim Vitrini">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                02.17 Defteri
              </p>
              <h2 className="mt-1 text-2xl font-medium text-[#EDE7DB]">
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
            <div className="space-y-4">
              {benimSiirler.map((siir) => {
                const preview = getVersePreview(siir.icerik, 3);
                return (
                  <article
                    key={siir.id}
                    className="group rounded-xl border border-[#1F242D] bg-[#13161C] transition-colors hover:border-[#D4A359]/50"
                  >
                    <Link href={`/siir/${siir.slug}`} className="block p-6">
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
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

                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/80">
                        {preview.text}
                        {preview.truncated ? "\n…" : ""}
                      </p>

                      {(siir.etiketler ?? []).length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(siir.etiketler ?? []).slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[#1F242D] bg-[#0B0D10]/70 px-2.5 py-0.5 font-mono text-[10px] text-[#8E929B]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Dizelerde Yeni Kaybolanlar Vitrin */}
        <section aria-label="Dizelerde Yeni Kaybolanlar Vitrini">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                Atölye Katılımcıları
              </p>
              <h2 className="mt-1 text-2xl font-medium text-[#EDE7DB]">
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
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C] p-8 text-center">
              <MessageSquareQuote className="mx-auto h-7 w-7 text-[#D4A359]/70" />
              <p className="mt-4 text-lg font-medium text-[#EDE7DB]">
                Dizelerde yeni kaybolanların ilk satırları seni bekliyor
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm italic text-[#8E929B]">
                Kendi mahlasınla kayıt ol, şiirini gönder ve okurlarla aynı
                atölyede buluş.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/siir-gonder"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
                >
                  <Feather className="h-3.5 w-3.5" />
                  <span>Şiirini Gönder</span>
                </Link>
                <Link
                  href="/kayit"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs tracking-wider text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                >
                  <span>Kayıt Ol</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {amatorSiirler.map((siir) => {
                const preview = getVersePreview(siir.icerik, 3);
                return (
                  <article
                    key={siir.id}
                    className="group rounded-xl border border-[#1F242D] bg-[#13161C] transition-colors hover:border-[#D4A359]/50"
                  >
                    <Link href={`/siir/${siir.slug}`} className="block p-6">
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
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

                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/80">
                        {preview.text}
                        {preview.truncated ? "\n…" : ""}
                      </p>

                      {(siir.etiketler ?? []).length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(siir.etiketler ?? []).slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[#1F242D] bg-[#0B0D10]/70 px-2.5 py-0.5 font-mono text-[10px] text-[#8E929B]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function HomeFallback() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-12 pt-14 sm:pt-20">
      <div className="mb-16 h-72 rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="mb-16 grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-52 rounded-xl border border-[#1F242D] bg-[#13161C]/70"
          />
        ))}
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="h-60 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
        <div className="h-60 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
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
