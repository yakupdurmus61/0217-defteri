"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Feather,
  Heart,
  Lightbulb,
  Loader2,
  Lock,
  MessageSquareText,
  Send,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ProfilRol, Siir, SiirKatki } from "@/lib/types";
import { formatTurkishDate, getClosingLines } from "@/lib/utils";

export interface WorkshopUser {
  id: string;
  displayName: string;
  rol: ProfilRol;
}

interface PoemWorkshopProps {
  siir: Siir;
  initialKatkilar: SiirKatki[];
  currentUser: WorkshopUser | null;
}

type WorkshopTab = "devam_ettir" | "elestiri_begeni";

export function PoemWorkshop({
  siir,
  initialKatkilar,
  currentUser,
}: PoemWorkshopProps) {
  const [activeTab, setActiveTab] = useState<WorkshopTab>("devam_ettir");
  const [katkilar, setKatkilar] = useState<SiirKatki[]>(initialKatkilar);

  // Tab 1 state
  const [devamDizeleri, setDevamDizeleri] = useState("");
  // Tab 2 state
  const [begeniNotu, setBegeniNotu] = useState("");
  const [eksikNotu, setEksikNotu] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const devamKatkilari = useMemo(
    () => katkilar.filter((k) => k.katki_turu === "devam_ettir"),
    [katkilar]
  );

  const elestiriKatkilari = useMemo(
    () => katkilar.filter((k) => k.katki_turu === "elestiri_begeni"),
    [katkilar]
  );

  const closingLines = useMemo(
    () => getClosingLines(siir.icerik, 3),
    [siir.icerik]
  );

  const nextParam = encodeURIComponent(`/siir/${siir.slug}`);

  const handleSubmitContinuation = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (!currentUser) return;

    const cleaned = devamDizeleri.trim();
    if (!cleaned) {
      setFeedback({
        type: "error",
        text: "Lütfen en az bir devam dizesi veya kıta önerisi yazın.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("siir_katkilari")
      .insert({
        siir_id: siir.id,
        kullanici_id: currentUser.id,
        yazar_gorunen_ad: currentUser.displayName,
        katki_turu: "devam_ettir",
        devam_dizeleri: cleaned,
        begeni_notu: null,
        eksik_notu: null,
      })
      .select("*")
      .single();

    if (error) {
      setFeedback({
        type: "error",
        text: `Katkınız kaydedilemedi: ${error.message}`,
      });
    } else if (data) {
      setKatkilar((prev) => [data as SiirKatki, ...prev]);
      setDevamDizeleri("");
      setFeedback({
        type: "success",
        text: "Devam dizeniz atölyeye eklendi.",
      });
    }

    setSubmitting(false);
  };

  const handleSubmitCritique = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentUser) return;

    const cleanedBegeni = begeniNotu.trim();
    const cleanedEksik = eksikNotu.trim();

    if (!cleanedBegeni && !cleanedEksik) {
      setFeedback({
        type: "error",
        text: "Lütfen beğendiğiniz veya geliştirilebilecek gördüğünüz alanlardan en az birini doldurun.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("siir_katkilari")
      .insert({
        siir_id: siir.id,
        kullanici_id: currentUser.id,
        yazar_gorunen_ad: currentUser.displayName,
        katki_turu: "elestiri_begeni",
        devam_dizeleri: null,
        begeni_notu: cleanedBegeni || null,
        eksik_notu: cleanedEksik || null,
      })
      .select("*")
      .single();

    if (error) {
      setFeedback({
        type: "error",
        text: `Değerlendirmeniz kaydedilemedi: ${error.message}`,
      });
    } else if (data) {
      setKatkilar((prev) => [data as SiirKatki, ...prev]);
      setBegeniNotu("");
      setEksikNotu("");
      setFeedback({
        type: "success",
        text: "Değerlendirmeniz atölyeye eklendi.",
      });
    }

    setSubmitting(false);
  };

  const handleDeleteContribution = async (katki: SiirKatki) => {
    setDeletingId(katki.id);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("siir_katkilari")
      .delete()
      .eq("id", katki.id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Katkı silinemedi: ${error.message}`,
      });
    } else {
      setKatkilar((prev) => prev.filter((item) => item.id !== katki.id));
    }

    setDeletingId(null);
  };

  const canDelete = (katki: SiirKatki) =>
    Boolean(
      currentUser &&
        (currentUser.id === katki.kullanici_id || currentUser.rol === "admin")
    );

  return (
    <section
      aria-label="Şiir Atölyesi ve Okur Katkıları"
      className="mx-auto mt-14 max-w-2xl"
    >
      {/* Section Header */}
      <div className="mb-6 text-center">
        <p className="font-mono text-[11px] tracking-[0.24em] text-[#D4A359] uppercase">
          Etkileşimli Edebiyat Masası
        </p>
        <h2 className="mt-2 text-2xl font-medium tracking-tight text-[#EDE7DB] sm:text-3xl">
          Şiir Atölyesi &amp; Okur Katkıları
        </h2>
        <p className="mt-2 text-sm italic text-[#8E929B]">
          Bu şiire kendi dizenizle devam edin veya beğendiğiniz ve
          geliştirilebilecek yönleri diğer okurlarla paylaşın.
        </p>
      </div>

      {/* 2 Tabs */}
      <div
        role="tablist"
        aria-label="Atölye sekmeleri"
        className="mb-6 grid grid-cols-1 gap-2 rounded-xl border border-[#1F242D] bg-[#13161C] p-1.5 sm:grid-cols-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "devam_ettir"}
          onClick={() => {
            setActiveTab("devam_ettir");
            setFeedback(null);
          }}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 font-mono text-xs transition-colors ${
            activeTab === "devam_ettir"
              ? "bg-[#D4A359]/15 text-[#D4A359] border border-[#D4A359]/40"
              : "text-[#8E929B] hover:text-[#EDE7DB] border border-transparent"
          }`}
        >
          <Feather className="h-3.5 w-3.5 shrink-0" />
          <span className="text-left leading-snug">
            Bu Şiiri Sen Nasıl Devam Ettirirdin?
          </span>
          <span className="rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
            {devamKatkilari.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "elestiri_begeni"}
          onClick={() => {
            setActiveTab("elestiri_begeni");
            setFeedback(null);
          }}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 font-mono text-xs transition-colors ${
            activeTab === "elestiri_begeni"
              ? "bg-[#D4A359]/15 text-[#D4A359] border border-[#D4A359]/40"
              : "text-[#8E929B] hover:text-[#EDE7DB] border border-transparent"
          }`}
        >
          <MessageSquareText className="h-3.5 w-3.5 shrink-0" />
          <span className="text-left leading-snug">
            Beğenilen &amp; Eksik Görülen Yerler
          </span>
          <span className="rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
            {elestiriKatkilari.length}
          </span>
        </button>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mb-6 rounded-lg border px-4 py-3 font-mono text-xs ${
            feedback.type === "success"
              ? "border-[#D4A359]/45 bg-[#D4A359]/10 text-[#EDE7DB]"
              : "border-red-900/60 bg-red-950/35 text-red-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: Devam Ettir */}
      {activeTab === "devam_ettir" && (
        <div role="tabpanel" className="space-y-8">
          {/* Contribution Form or Auth Prompt */}
          {currentUser ? (
            <form
              onSubmit={handleSubmitContinuation}
              className="rounded-xl border border-[#1F242D] bg-[#13161C] p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#D4A359] uppercase">
                  Alternatif Devam Önerin
                </p>
                <span className="font-mono text-[11px] text-[#8E929B]">
                  Mahlas: {currentUser.displayName}
                </span>
              </div>

              <div className="mb-4 rounded-lg border border-[#1F242D] bg-[#0B0D10]/70 px-4 py-3">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#8E929B] uppercase">
                  Şiirin Bitiş Dizeleri
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm italic leading-relaxed text-[#EDE7DB]/75">
                  {closingLines}
                </p>
              </div>

              <label htmlFor="devam_dizeleri" className="sr-only">
                Devam dizeleriniz
              </label>
              <textarea
                id="devam_dizeleri"
                rows={4}
                value={devamDizeleri}
                onChange={(e) => setDevamDizeleri(e.target.value)}
                placeholder={
                  "Bu dizelerin ardından senin kaleminden nasıl bir kıta veya son dize dökülürdü?"
                }
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 font-serif text-base leading-relaxed text-[#EDE7DB] placeholder:italic placeholder:text-[#8E929B]/55 focus:border-[#D4A359]/70 focus:outline-none"
              />

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b] disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Devam Dizemi Paylaş</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C] p-6 text-center">
              <Lock className="mx-auto h-5 w-5 text-[#D4A359]/80" />
              <p className="mt-3 text-base text-[#EDE7DB]">
                Bu şiire kendi devam dizenizi eklemek ister misiniz?
              </p>
              <p className="mt-1 text-sm italic text-[#8E929B]">
                Tüm katkıları serbestçe okuyabilirsiniz; kendi dizelerinizi
                eklemek için giriş yapmanız yeterli.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href={`/giris?next=${nextParam}`}
                  className="rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
                >
                  Giriş Yap
                </Link>
                <Link
                  href={`/kayit?next=${nextParam}`}
                  className="rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs tracking-wider text-[#EDE7DB] uppercase transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                >
                  Kayıt Ol
                </Link>
              </div>
            </div>
          )}

          {/* Continuation List */}
          {devamKatkilari.length === 0 ? (
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C]/60 px-6 py-12 text-center">
              <p className="text-base italic text-[#8E929B]">
                Bu şiir için henüz devam dizesi önerilmemiş. İlk alternatif
                kıtayı sen yazabilirsin.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {devamKatkilari.map((katki) => (
                <article
                  key={katki.id}
                  className="rounded-xl border border-[#1F242D] bg-[#13161C] p-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#1F242D] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-medium text-[#D4A359]">
                        {katki.yazar_gorunen_ad}
                      </span>
                      <span className="text-[#1F242D]">&middot;</span>
                      <span className="font-mono text-[11px] text-[#8E929B]">
                        {formatTurkishDate(katki.created_at)}
                      </span>
                    </div>
                    {canDelete(katki) && (
                      <button
                        type="button"
                        disabled={deletingId === katki.id}
                        onClick={() => handleDeleteContribution(katki)}
                        title="Katkıyı sil"
                        className="cursor-pointer rounded p-1 text-[#8E929B] transition-colors hover:text-red-400 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Side-by-side / stacked comparison with poet's closing lines */}
                  <div className="space-y-4">
                    <div className="rounded-lg border border-[#1F242D]/70 bg-[#0B0D10]/55 px-4 py-3">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-[#8E929B] uppercase">
                        Şairin Dizeleri ({siir.yazar_adi || "02.17"})
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-sm italic leading-relaxed text-[#8E929B]">
                        {closingLines}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#0B0D10]/85 px-5 py-4">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-[#D4A359] uppercase">
                        {katki.yazar_gorunen_ad} &middot; Devam Önerisi
                      </p>
                      <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-[#EDE7DB]">
                        {katki.devam_dizeleri}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Beğenilen & Eksik Görülen Yerler */}
      {activeTab === "elestiri_begeni" && (
        <div role="tabpanel" className="space-y-8">
          {currentUser ? (
            <form
              onSubmit={handleSubmitCritique}
              className="rounded-xl border border-[#1F242D] bg-[#13161C] p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#D4A359] uppercase">
                  Atölye Değerlendirmen
                </p>
                <span className="font-mono text-[11px] text-[#8E929B]">
                  Mahlas: {currentUser.displayName}
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="begeni_notu"
                    className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-[#D4A359]"
                  >
                    <Heart className="h-3.5 w-3.5" />
                    <span>Bu şiirde en beğendiğiniz dize / duygu</span>
                  </label>
                  <textarea
                    id="begeni_notu"
                    rows={4}
                    value={begeniNotu}
                    onChange={(e) => setBegeniNotu(e.target.value)}
                    placeholder="Sizi en çok etkileyen dize, imge veya duygu..."
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 text-sm leading-relaxed text-[#EDE7DB] placeholder:italic placeholder:text-[#8E929B]/55 focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eksik_notu"
                    className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-[#8E929B]"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Eksik gördüğünüz veya geliştirilebilecek yön</span>
                  </label>
                  <textarea
                    id="eksik_notu"
                    rows={4}
                    value={eksikNotu}
                    onChange={(e) => setEksikNotu(e.target.value)}
                    placeholder="Ritim, imge, akış veya duygu geçişi üzerine yapıcı notunuz..."
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 text-sm leading-relaxed text-[#EDE7DB] placeholder:italic placeholder:text-[#8E929B]/55 focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b] disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Değerlendirmeyi Paylaş</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C] p-6 text-center">
              <Lock className="mx-auto h-5 w-5 text-[#D4A359]/80" />
              <p className="mt-3 text-base text-[#EDE7DB]">
                Şiir hakkındaki gözlemlerinizi paylaşmak ister misiniz?
              </p>
              <p className="mt-1 text-sm italic text-[#8E929B]">
                Beğendiğiniz dizeleri ve yapıcı eleştirilerinizi eklemek için
                giriş yapın veya kayıt olun.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href={`/giris?next=${nextParam}`}
                  className="rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
                >
                  Giriş Yap
                </Link>
                <Link
                  href={`/kayit?next=${nextParam}`}
                  className="rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs tracking-wider text-[#EDE7DB] uppercase transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                >
                  Kayıt Ol
                </Link>
              </div>
            </div>
          )}

          {/* Critique List */}
          {elestiriKatkilari.length === 0 ? (
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C]/60 px-6 py-12 text-center">
              <p className="text-base italic text-[#8E929B]">
                Henüz okur değerlendirmesi eklenmemiş. İlk yapıcı notu sen
                düşebilirsin.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {elestiriKatkilari.map((katki) => (
                <article
                  key={katki.id}
                  className="rounded-xl border border-[#1F242D] bg-[#13161C] p-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#1F242D] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-medium text-[#D4A359]">
                        {katki.yazar_gorunen_ad}
                      </span>
                      <span className="text-[#1F242D]">&middot;</span>
                      <span className="font-mono text-[11px] text-[#8E929B]">
                        {formatTurkishDate(katki.created_at)}
                      </span>
                    </div>
                    {canDelete(katki) && (
                      <button
                        type="button"
                        disabled={deletingId === katki.id}
                        onClick={() => handleDeleteContribution(katki)}
                        title="Değerlendirmeyi sil"
                        className="cursor-pointer rounded p-1 text-[#8E929B] transition-colors hover:text-red-400 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#0B0D10]/80 p-4">
                      <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#D4A359] uppercase">
                        <Heart className="h-3 w-3" />
                        Beğenilen Dize / Duygu
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/90">
                        {katki.begeni_notu?.trim() || (
                          <span className="italic text-[#8E929B]/60">
                            Not düşülmemiş.
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#1F242D] border-l-2 border-l-[#8E929B]/60 bg-[#0B0D10]/80 p-4">
                      <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase">
                        <Lightbulb className="h-3 w-3" />
                        Geliştirilebilecek Yön
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/85">
                        {katki.eksik_notu?.trim() || (
                          <span className="italic text-[#8E929B]/60">
                            Not düşülmemiş.
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
