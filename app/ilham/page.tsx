import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Feather, Flame, Sparkles, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { IlhamCagrisi, Siir } from "@/lib/types";
import { formatStamp } from "@/lib/utils";

export const metadata: Metadata = {
  title: "02.17 İlham Çağrısı",
  description:
    "Haftalık 02.17 İlham Dizesi çağrısı: Aynı dizeden doğan farklı kalemler ve karşılaştırmalı şiir atölyesi.",
};

async function IlhamContent() {
  const supabase = await createClient();

  const { data: ilhamRows } = await supabase
    .from("ilham_cagrilari")
    .select("*")
    .order("aktif", { ascending: false })
    .order("created_at", { ascending: false });

  const allIlhamlar: IlhamCagrisi[] =
    (ilhamRows as IlhamCagrisi[] | null) ?? [];
  const activeIlham =
    allIlhamlar.find((item) => item.aktif) ?? allIlhamlar[0] ?? null;

  let katilimSiirler: Siir[] = [];
  if (activeIlham) {
    const { data: siirRows } = await supabase
      .from("siirler")
      .select("*")
      .eq("ilham_id", activeIlham.id)
      .eq("durum", "yayinda")
      .order("created_at", { ascending: false });
    katilimSiirler = (siirRows as Siir[] | null) ?? [];
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 pt-12 sm:pt-16 lg:px-10">
      {/* Page Header */}
      <header className="mb-10 border-b border-[#1F242D] pb-8 text-center">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.26em] text-[#D4A359] uppercase">
          <Flame className="h-3.5 w-3.5" />
          Haftalık Atölye Çağrısı
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-[#EDE7DB] sm:text-5xl">
          02.17 İlham Dizesi
        </h1>
        <p className="mx-auto mt-3.5 max-w-2xl text-base italic leading-relaxed text-[#8E929B]">
          Her hafta aynı açılış dizesinden yola çıkıp farklı sesleri yan yana
          dinlediğimiz ortak şiir masası.
        </p>
      </header>

      {/* Active Weekly Prompt Card */}
      {!activeIlham ? (
        <div className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
          <p className="text-lg italic text-[#EDE7DB]/85">
            Şu anda aktif bir haftalık ilham çağrısı bulunmuyor.
          </p>
          <p className="mt-2 font-mono text-xs text-[#8E929B]">
            Yeni haftanın ilham dizesi yakında burada paylaşılacak.
          </p>
        </div>
      ) : (
        <>
          <section
            aria-label="Aktif Haftalık İlham Çağrısı"
            className="relative mb-16 overflow-hidden rounded-2xl border border-[#D4A359]/40 border-l-2 border-l-[#D4A359] bg-[#13161C]/95 p-8 shadow-[0_28px_80px_-32px_rgba(0,0,0,0.92)] sm:p-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#D4A359]/75 via-[#D4A359]/20 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#D4A359]/[0.06] blur-3xl"
            />

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A359]/45 bg-[#D4A359]/12 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#D4A359] uppercase">
                    <Sparkles className="h-3 w-3" />
                    Aktif Çağrı
                  </span>
                  <span className="font-mono text-xs text-[#8E929B]">
                    {activeIlham.baslik}
                  </span>
                </div>

                <blockquote className="border-l-2 border-[#D4A359]/55 pl-5 whitespace-pre-line font-serif text-xl italic leading-[1.85] text-[#EDE7DB] sm:text-2xl">
                  “{activeIlham.ilham_dizesi}”
                </blockquote>

                {activeIlham.aciklama && (
                  <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#8E929B] sm:text-base">
                    {activeIlham.aciklama}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                <Link
                  href={`/siir-gonder?ilham=${activeIlham.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4A359] px-6 py-3.5 font-mono text-xs font-medium tracking-[0.14em] text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b] lg:w-auto"
                >
                  <Feather className="h-4 w-4" />
                  <span>Bu Çağrıya Şiir Yaz</span>
                </Link>
                <p className="text-center font-mono text-[11px] text-[#8E929B] lg:text-right">
                  Şiiriniz onaylandıktan sonra aşağıda diğer kalemlerle yan yana
                  sergilenir.
                </p>
              </div>
            </div>
          </section>

          {/* Comparative Grid of Approved Poems for This Prompt */}
          <section aria-label="Bu çağrıya yazılan şiirler">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                  Aynı Dizeden Doğan Sesler
                </p>
                <h2 className="mt-1 text-2xl font-medium text-[#EDE7DB] sm:text-3xl">
                  Çağrıya Yazılan Şiirler ({katilimSiirler.length})
                </h2>
              </div>
              <Link
                href={`/siir-gonder?ilham=${activeIlham.id}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
              >
                <span>Sen de Katıl</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {katilimSiirler.length === 0 ? (
              <div className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
                <Feather className="mx-auto h-7 w-7 text-[#D4A359]/75" />
                <p className="mt-4 text-lg font-medium text-[#EDE7DB]">
                  Bu haftaki ilham dizesine henüz onaylanmış şiir eklenmedi.
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm italic text-[#8E929B]">
                  İlk sesi sen bırak; aynı başlangıç dizesinin senin kaleminde
                  nereye aktığını okurlarla paylaş.
                </p>
                <Link
                  href={`/siir-gonder?ilham=${activeIlham.id}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b]"
                >
                  <Feather className="h-3.5 w-3.5" />
                  <span>İlk Şiiri Gönder</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {katilimSiirler.map((siir) => (
                  <article
                    key={siir.id}
                    className="group flex flex-col justify-between rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/45 bg-[#13161C]/90 transition-all duration-300 hover:border-[#D4A359]/60 hover:border-l-[#D4A359] hover:shadow-[0_0_28px_rgba(212,163,89,0.09)]"
                  >
                    <Link
                      href={`/siir/${siir.slug}`}
                      className="flex h-full flex-col justify-between p-6"
                    >
                      <div>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/35 bg-[#D4A359]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#D4A359]">
                            <User className="h-3 w-3" />
                            {siir.yazar_adi || "02.17"}
                          </span>
                          <span className="font-mono text-[10px] text-[#8E929B]">
                            {formatStamp(
                              siir.yazim_saati,
                              siir.created_at,
                              siir.mekan
                            )}
                          </span>
                        </div>

                        <h3 className="text-xl font-medium text-[#EDE7DB] transition-colors group-hover:text-[#D4A359]">
                          {siir.baslik}
                        </h3>

                        <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/85">
                          {siir.icerik}
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#1F242D] pt-4 font-mono text-[11px] text-[#8E929B] group-hover:text-[#D4A359]">
                        <span>Tam Sayfa &amp; Atölye</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function IlhamFallback() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="mb-12 h-56 rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-64 rounded-xl border border-[#1F242D] bg-[#13161C]/70"
          />
        ))}
      </div>
    </div>
  );
}

export default function IlhamPage() {
  return (
    <Suspense fallback={<IlhamFallback />}>
      <IlhamContent />
    </Suspense>
  );
}
