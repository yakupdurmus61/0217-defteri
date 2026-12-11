"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Feather,
  FileEdit,
  Flame,
  Loader2,
  RefreshCw,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { PoemAudioInput } from "@/components/PoemAudioInput";
import { createClient } from "@/lib/supabase/client";
import type { IlhamCagrisi, Profil, Siir } from "@/lib/types";
import { formatStamp, parseTagsInput, slugifyTurkish } from "@/lib/utils";

interface SubmitPoemPanelProps {
  profil: Profil;
  initialSiirler: Siir[];
  ilhamlar?: IlhamCagrisi[];
  preselectedIlhamId?: string | null;
}

export function SubmitPoemPanel({
  profil,
  initialSiirler,
  ilhamlar = [],
  preselectedIlhamId = null,
}: SubmitPoemPanelProps) {
  const router = useRouter();
  const [siirler, setSiirler] = useState<Siir[]>(initialSiirler);

  const [baslik, setBaslik] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [icerik, setIcerik] = useState("");
  const [yazimSaati, setYazimSaati] = useState("02.17");
  const [mekan, setMekan] = useState("");
  const [etiketlerInput, setEtiketlerInput] = useState("");
  const [defterNotu, setDefterNotu] = useState("");
  const [sesUrl, setSesUrl] = useState<string | null>(null);
  const [selectedIlhamId, setSelectedIlhamId] = useState<string>(
    preselectedIlhamId ?? ""
  );

  const selectedIlham = useMemo(
    () => ilhamlar.find((item) => item.id === selectedIlhamId) ?? null,
    [ilhamlar, selectedIlhamId]
  );

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const displayName = profil.mahlas?.trim() || profil.ad_soyad?.trim() || "Şair";

  const tagPreview = useMemo(
    () => parseTagsInput(etiketlerInput),
    [etiketlerInput]
  );

  const stats = useMemo(() => {
    const yayinda = siirler.filter((s) => s.durum === "yayinda").length;
    const onayBekliyor = siirler.filter(
      (s) => s.durum === "onay_bekliyor"
    ).length;
    const taslak = siirler.filter((s) => s.durum === "taslak").length;
    return { yayinda, onayBekliyor, taslak };
  }, [siirler]);

  const handleTitleChange = (value: string) => {
    setBaslik(value);
    if (!slugManuallyEdited) {
      setSlug(slugifyTurkish(value));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const cleanedTitle = baslik.trim();
    const cleanedSlug = slugifyTurkish(slug.trim() || cleanedTitle);
    const cleanedContent = icerik.trim();

    if (!cleanedTitle) {
      setFeedback({ type: "error", text: "Lütfen şiiriniz için bir başlık girin." });
      return;
    }
    if (!cleanedSlug) {
      setFeedback({ type: "error", text: "Geçerli bir kısa adres (slug) üretilemedi." });
      return;
    }
    if (!cleanedContent) {
      setFeedback({ type: "error", text: "Şiir dizeleri boş bırakılamaz." });
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from("siirler")
      .insert({
        baslik: cleanedTitle,
        slug: cleanedSlug,
        icerik: cleanedContent,
        defter_notu: defterNotu.trim() || null,
        yazim_saati: yazimSaati.trim() || "02.17",
        mekan: mekan.trim() || null,
        etiketler: parseTagsInput(etiketlerInput),
        yazar_id: profil.id,
        yazar_adi: displayName,
        tur: "amator",
        durum: "onay_bekliyor",
        one_cikan: false,
        ses_url: sesUrl || null,
        ilham_id: selectedIlhamId || null,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        setFeedback({
          type: "error",
          text: "Bu kısa adres (slug) zaten kullanılıyor. Lütfen slug alanını biraz değiştirip tekrar deneyin.",
        });
      } else {
        setFeedback({
          type: "error",
          text: `Şiir gönderilemedi: ${error.message}`,
        });
      }
      setSubmitting(false);
      return;
    }

    const inserted = data as Siir;
    setSiirler((prev) => [inserted, ...prev]);
    setBaslik("");
    setSlug("");
    setSlugManuallyEdited(false);
    setIcerik("");
    setYazimSaati("02.17");
    setMekan("");
    setEtiketlerInput("");
    setDefterNotu("");
    setSesUrl(null);
    setFeedback({
      type: "success",
      text: `"${inserted.baslik}" editör onayına gönderildi. Onaylandığında Dizelerde Yeni Kaybolanlar bölümünde yayımlanacaktır.`,
    });
    setSubmitting(false);
    router.refresh();
  };

  const handleDeleteOwn = async (siir: Siir) => {
    setDeletingId(siir.id);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase.from("siirler").delete().eq("id", siir.id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Şiir silinemedi: ${error.message}`,
      });
    } else {
      setSiirler((prev) => prev.filter((item) => item.id !== siir.id));
      setFeedback({
        type: "success",
        text: `"${siir.baslik}" kaydınız silindi.`,
      });
      router.refresh();
    }

    setDeletingId(null);
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
      {/* Header */}
      <header className="mb-10 border-b border-[#1F242D] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.24em] text-[#D4A359] uppercase">
              <User className="h-3.5 w-3.5" />
              {displayName} &middot; Şair Masası
            </p>
            <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#EDE7DB]">
              Şiir Gönder
            </h1>
            <p className="mt-2 text-sm italic text-[#8E929B]">
              Gönderdiğiniz şiirler editör incelemesinin ardından Dizelerde Yeni
              Kaybolanlar köşesinde mahlasınızla yayımlanır.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 font-mono text-xs">
            <Link
              href="/profil?durum=onay_bekliyor"
              className="rounded-lg border border-[#1F242D] bg-[#13161C] px-3 py-1.5 text-[#D4A359] transition-colors hover:border-[#D4A359]/60 hover:bg-[#D4A359]/10"
            >
              Onay Bekleyen: {stats.onayBekliyor}
            </Link>
            <Link
              href="/profil?durum=yayinda"
              className="rounded-lg border border-[#1F242D] bg-[#13161C] px-3 py-1.5 text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
            >
              Yayında: {stats.yayinda}
            </Link>
          </div>
        </div>
      </header>

      {/* Feedback */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mb-8 rounded-lg border px-4 py-3 font-mono text-xs ${
            feedback.type === "success"
              ? "border-[#D4A359]/45 bg-[#D4A359]/10 text-[#EDE7DB]"
              : "border-red-900/60 bg-red-950/35 text-red-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Submission Form */}
      <section className="mb-14 rounded-2xl border border-[#1F242D] bg-[#13161C] p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-2 border-b border-[#1F242D] pb-4">
          <Feather className="h-4 w-4 text-[#D4A359]" />
          <h2 className="text-xl font-medium text-[#EDE7DB]">
            Yeni Şiir Gönderimi
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Haftalık İlham Çağrısı Seçimi */}
          {ilhamlar.length > 0 && (
            <div className="rounded-xl border border-[#D4A359]/30 bg-[#0B0D10]/85 p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ilham_select"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] text-[#D4A359] uppercase"
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>Haftalık İlham Çağrısı (İsteğe Bağlı)</span>
                </label>
                <Link
                  href="/ilham"
                  className="font-mono text-[10px] text-[#8E929B] hover:text-[#D4A359]"
                >
                  Çağrı sayfasını gör &rarr;
                </Link>
              </div>
              <select
                id="ilham_select"
                value={selectedIlhamId}
                onChange={(e) => setSelectedIlhamId(e.target.value)}
                className="w-full rounded-lg border border-[#1F242D] bg-[#13161C] px-3.5 py-2 font-mono text-xs text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
              >
                <option value="">Serbest şiir gönder (çağrıya bağlı değil)</option>
                {ilhamlar.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.aktif ? "★ Aktif: " : ""}
                    {item.baslik}
                  </option>
                ))}
              </select>

              {selectedIlham && (
                <div className="mt-3 rounded-lg border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#13161C]/90 px-4 py-3">
                  <p className="whitespace-pre-line font-serif text-sm italic leading-relaxed text-[#EDE7DB]">
                    “{selectedIlham.ilham_dizesi}”
                  </p>
                  {selectedIlham.aciklama && (
                    <p className="mt-1.5 font-mono text-[11px] text-[#8E929B]">
                      {selectedIlham.aciklama}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="baslik"
                className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
              >
                Şiir Başlığı *
              </label>
              <input
                id="baslik"
                type="text"
                required
                value={baslik}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Örn. Yağmurun Bıraktığı İz"
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-base text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="slug"
                  className="font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
                >
                  Kısa Adres (Slug) *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSlugManuallyEdited(false);
                    setSlug(slugifyTurkish(baslik));
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] text-[#D4A359] hover:text-[#EDE7DB]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Başlıktan üret
                </button>
              </div>
              <div className="flex items-center overflow-hidden rounded-lg border border-[#1F242D] bg-[#0B0D10] focus-within:border-[#D4A359]/70">
                <span className="border-r border-[#1F242D] px-3 py-2.5 font-mono text-xs text-[#8E929B]">
                  /siir/
                </span>
                <input
                  id="slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setSlug(e.target.value);
                  }}
                  onBlur={() => setSlug(slugifyTurkish(slug || baslik))}
                  placeholder="yagmurun-biraktigi-iz"
                  className="w-full bg-transparent px-3 py-2.5 font-mono text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="icerik"
              className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
            >
              Dizeler *
            </label>
            <textarea
              id="icerik"
              rows={11}
              required
              value={icerik}
              onChange={(e) => setIcerik(e.target.value)}
              placeholder={"Dizelerinizi satır sonlarına özen göstererek buraya yazın..."}
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3.5 font-serif text-base leading-relaxed text-[#EDE7DB] placeholder:italic placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="yazim_saati"
                className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
              >
                Yazım Saati
              </label>
              <input
                id="yazim_saati"
                type="text"
                value={yazimSaati}
                onChange={(e) => setYazimSaati(e.target.value)}
                placeholder="02.17"
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mekan"
                className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
              >
                Mekân (İsteğe bağlı)
              </label>
              <input
                id="mekan"
                type="text"
                value={mekan}
                onChange={(e) => setMekan(e.target.value)}
                placeholder="Örn. Ankara, İzmir"
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="etiketler"
                className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
              >
                Etiketler (virgülle)
              </label>
              <input
                id="etiketler"
                type="text"
                value={etiketlerInput}
                onChange={(e) => setEtiketlerInput(e.target.value)}
                placeholder="gece, özlem, şehir"
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
              />
            </div>
          </div>

          {tagPreview.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tagPreview.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#1F242D] bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[11px] text-[#D4A359]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div>
            <label
              htmlFor="defter_notu"
              className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
            >
              02.17 Notu (İsteğe bağlı)
            </label>
            <textarea
              id="defter_notu"
              rows={3}
              value={defterNotu}
              onChange={(e) => setDefterNotu(e.target.value)}
              placeholder="Bu şiiri yazarken aklınızdan geçen küçük bir not..."
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 text-sm italic leading-relaxed text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
            />
          </div>

          <PoemAudioInput
            value={sesUrl}
            onChange={setSesUrl}
            userId={profil.id}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1F242D] pt-5">
            <p className="font-mono text-[11px] text-[#8E929B]">
              Görünen şair adı:{" "}
              <span className="text-[#D4A359]">{displayName}</span>
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>Onaya Gönder</span>
            </button>
          </div>
        </form>
      </section>

      {/* Submitted Poems Status List */}
      <section aria-label="Gönderdiğim şiirler">
        <h2 className="mb-5 font-mono text-xs tracking-[0.2em] text-[#8E929B] uppercase">
          Gönderdiğim Şiirler ({siirler.length})
        </h2>

        {siirler.length === 0 ? (
          <div className="rounded-xl border border-[#1F242D] bg-[#13161C] px-6 py-12 text-center">
            <p className="text-base italic text-[#8E929B]">
              Henüz gönderdiğiniz bir şiir bulunmuyor. Yukarıdaki formdan ilk
              şiirinizi paylaşabilirsiniz.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {siirler.map((siir) => (
              <article
                key={siir.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#1F242D] bg-[#13161C] p-5 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {siir.durum === "yayinda" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-emerald-300 uppercase">
                        <CheckCircle2 className="h-3 w-3" />
                        Yayında
                      </span>
                    )}
                    {siir.durum === "onay_bekliyor" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/45 bg-[#D4A359]/12 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#D4A359] uppercase">
                        <Clock className="h-3 w-3" />
                        Onay Bekliyor
                      </span>
                    )}
                    {siir.durum === "taslak" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#1F242D] bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#8E929B] uppercase">
                        <FileEdit className="h-3 w-3" />
                        Taslak / Reddedildi
                      </span>
                    )}
                  </div>

                  <h3 className="truncate text-lg font-medium text-[#EDE7DB]">
                    {siir.baslik}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#8E929B]">
                    {formatStamp(siir.yazim_saati, siir.created_at, siir.mekan)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/siir/${siir.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-1.5 font-mono text-[11px] text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{siir.durum === "yayinda" ? "Görüntüle" : "Önizle"}</span>
                  </Link>

                  {siir.durum !== "yayinda" && (
                    <button
                      type="button"
                      disabled={deletingId === siir.id}
                      onClick={() => handleDeleteOwn(siir)}
                      title="Gönderimi sil"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 font-mono text-[11px] text-[#8E929B] transition-colors hover:border-red-900/70 hover:text-red-400 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
