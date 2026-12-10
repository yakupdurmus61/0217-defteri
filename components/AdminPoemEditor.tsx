"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Flame,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { PoemAudioInput } from "@/components/PoemAudioInput";
import { createClient } from "@/lib/supabase/client";
import type { IlhamCagrisi, Profil, Siir, SiirDurum } from "@/lib/types";
import { parseTagsInput, slugifyTurkish } from "@/lib/utils";

interface AdminPoemEditorProps {
  adminProfil: Profil;
  initialSiir?: Siir | null;
  ilhamlar?: IlhamCagrisi[];
}

export function AdminPoemEditor({
  adminProfil,
  initialSiir = null,
  ilhamlar = [],
}: AdminPoemEditorProps) {
  const router = useRouter();
  const isEditing = Boolean(initialSiir);

  const [baslik, setBaslik] = useState(initialSiir?.baslik ?? "");
  const [slug, setSlug] = useState(initialSiir?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditing);
  const [icerik, setIcerik] = useState(initialSiir?.icerik ?? "");
  const [defterNotu, setDefterNotu] = useState(initialSiir?.defter_notu ?? "");
  const [yazimSaati, setYazimSaati] = useState(
    initialSiir?.yazim_saati || "02.17"
  );
  const [mekan, setMekan] = useState(initialSiir?.mekan ?? "");
  const [etiketlerInput, setEtiketlerInput] = useState(
    (initialSiir?.etiketler ?? []).join(", ")
  );
  const [durum, setDurum] = useState<SiirDurum>(
    initialSiir?.durum ?? "taslak"
  );
  const [oneCikan, setOneCikan] = useState(initialSiir?.one_cikan ?? false);
  const [sesUrl, setSesUrl] = useState<string | null>(
    initialSiir?.ses_url ?? null
  );
  const [ilhamId, setIlhamId] = useState<string>(initialSiir?.ilham_id ?? "");

  const [savingMode, setSavingMode] = useState<"stay" | "back" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const adminAuthorName =
    adminProfil.mahlas?.trim() || adminProfil.ad_soyad?.trim() || "02.17";

  const parsedTagPreview = useMemo(
    () => parseTagsInput(etiketlerInput),
    [etiketlerInput]
  );

  const persistPoem = async (redirectAfter: boolean) => {
    setFeedback(null);

    const cleanedTitle = baslik.trim();
    const cleanedSlug = slugifyTurkish(slug.trim() || cleanedTitle);
    const cleanedContent = icerik.trim();

    if (!cleanedTitle || !cleanedSlug || !cleanedContent) {
      setFeedback({
        type: "error",
        text: "Başlık, slug ve dizeler boş bırakılamaz.",
      });
      return;
    }

    setSavingMode(redirectAfter ? "back" : "stay");
    const supabase = createClient();

    const payload = {
      baslik: cleanedTitle,
      slug: cleanedSlug,
      icerik: cleanedContent,
      defter_notu: defterNotu.trim() || null,
      yazim_saati: yazimSaati.trim() || "02.17",
      mekan: mekan.trim() || null,
      etiketler: parseTagsInput(etiketlerInput),
      durum,
      one_cikan: oneCikan,
      tur: initialSiir?.tur ?? ("benim" as const),
      yazar_id: initialSiir?.yazar_id ?? adminProfil.id,
      yazar_adi: initialSiir?.yazar_adi ?? adminAuthorName,
      ses_url: sesUrl || null,
      ilham_id: ilhamId || null,
      updated_at: new Date().toISOString(),
    };

    if (initialSiir) {
      const { error } = await supabase
        .from("siirler")
        .update(payload)
        .eq("id", initialSiir.id);

      if (error) {
        setFeedback({
          type: "error",
          text:
            error.code === "23505"
              ? "Bu slug zaten başka bir şiirde kullanılıyor."
              : `Güncelleme hatası: ${error.message}`,
        });
        setSavingMode(null);
        return;
      }

      setSlug(cleanedSlug);
      if (redirectAfter) {
        router.push("/yonetim");
        router.refresh();
      } else {
        setFeedback({
          type: "success",
          text: `"${cleanedTitle}" kaydedildi.`,
        });
        setSavingMode(null);
        router.refresh();
      }
    } else {
      const { data, error } = await supabase
        .from("siirler")
        .insert(payload)
        .select("id")
        .single();

      if (error || !data) {
        setFeedback({
          type: "error",
          text:
            error?.code === "23505"
              ? "Bu slug zaten başka bir şiirde kullanılıyor."
              : `Kayıt hatası: ${error?.message ?? "Bilinmeyen hata"}`,
        });
        setSavingMode(null);
        return;
      }

      if (redirectAfter) {
        router.push("/yonetim");
        router.refresh();
      } else {
        router.replace(`/yonetim/siir/${data.id}`);
        router.refresh();
      }
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await persistPoem(true);
  };

  const handleDelete = async () => {
    if (!initialSiir) return;
    setDeleting(true);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("siirler")
      .delete()
      .eq("id", initialSiir.id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Silme hatası: ${error.message}`,
      });
      setDeleting(false);
      setConfirmDelete(false);
      return;
    }

    router.push("/yonetim");
    router.refresh();
  };

  const isSaving = savingMode !== null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
      {/* Top Navigation */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/yonetim"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Yönetim Paneline Dön</span>
        </Link>

        {initialSiir && (
          <Link
            href={`/siir/${slug || initialSiir.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#13161C] px-3.5 py-1.5 font-mono text-xs text-[#8E929B] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
          >
            <span>Şiiri Önizle</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Main Editor Card */}
      <section className="rounded-2xl border border-[#1F242D] bg-[#13161C] p-6 sm:p-10">
        <header className="mb-8 border-b border-[#1F242D] pb-6">
          <p className="font-mono text-[11px] tracking-[0.24em] text-[#D4A359] uppercase">
            {initialSiir?.tur === "amator"
              ? "Dizelerde Yeni Kaybolanlar"
              : "Şiirlerim"}{" "}
            &middot; {isEditing ? "Düzenleme Sayfası" : "Yeni Kayıt"}
          </p>
          <h1 className="mt-2 text-2xl font-medium tracking-tight text-[#EDE7DB] sm:text-3xl">
            {isEditing ? initialSiir?.baslik : "Yeni Şiir Ekle"}
          </h1>
        </header>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mb-7 flex items-center gap-2 rounded-lg border px-4 py-3 font-mono text-xs ${
              feedback.type === "success"
                ? "border-[#D4A359]/45 bg-[#D4A359]/10 text-[#EDE7DB]"
                : "border-red-900/60 bg-red-950/35 text-red-300"
            }`}
          >
            {feedback.type === "success" && (
              <Check className="h-4 w-4 text-[#D4A359]" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="baslik"
                className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
              >
                Başlık *
              </label>
              <input
                id="baslik"
                type="text"
                required
                value={baslik}
                onChange={(e) => {
                  const val = e.target.value;
                  setBaslik(val);
                  if (!slugManuallyEdited) {
                    setSlug(slugifyTurkish(val));
                  }
                }}
                placeholder="Örn. Gece Yarısı Penceresi"
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-base text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="slug"
                  className="font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
                >
                  Slug (Kısa Adres) *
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
                  className="w-full bg-transparent px-3 py-2.5 font-mono text-sm text-[#EDE7DB] focus:outline-none"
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
              rows={16}
              required
              value={icerik}
              onChange={(e) => setIcerik(e.target.value)}
              placeholder={"Dizelerinizi satır sonlarını koruyarak yazın..."}
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-5 py-4 font-serif text-base leading-[1.85] text-[#EDE7DB] placeholder:italic placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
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
                Mekân
              </label>
              <input
                id="mekan"
                type="text"
                value={mekan}
                onChange={(e) => setMekan(e.target.value)}
                placeholder="İstanbul"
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
                placeholder="gece, sessizlik"
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
              />
            </div>
          </div>

          {parsedTagPreview.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {parsedTagPreview.map((tag) => (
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
              placeholder="Sayfa kenarına düşülen küçük bir not..."
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 text-sm italic leading-relaxed text-[#EDE7DB] placeholder:text-[#8E929B]/45 focus:border-[#D4A359]/70 focus:outline-none"
            />
          </div>

          {/* Sesli Şiir Yükleme / Kayıt */}
          <PoemAudioInput
            value={sesUrl}
            onChange={setSesUrl}
            userId={adminProfil.id}
          />

          {/* İsteğe Bağlı Haftalık İlham Çağrısı Bağlantısı */}
          {ilhamlar.length > 0 && (
            <div>
              <label
                htmlFor="ilham_id"
                className="mb-2 flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
              >
                <Flame className="h-3.5 w-3.5 text-[#D4A359]" />
                <span>Haftalık İlham Çağrısı (İsteğe bağlı)</span>
              </label>
              <select
                id="ilham_id"
                value={ilhamId}
                onChange={(e) => setIlhamId(e.target.value)}
                className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-xs text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
              >
                <option value="">Çağrıya bağlı değil</option>
                {ilhamlar.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.aktif ? "★ " : ""}
                    {item.baslik}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status & Featured Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1F242D] pt-6">
            <div className="flex flex-wrap items-center gap-5">
              <div className="inline-flex overflow-hidden rounded-lg border border-[#1F242D] bg-[#0B0D10]">
                <button
                  type="button"
                  onClick={() => setDurum("taslak")}
                  className={`cursor-pointer px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    durum === "taslak"
                      ? "bg-[#1F242D] text-[#EDE7DB]"
                      : "text-[#8E929B] hover:text-[#EDE7DB]"
                  }`}
                >
                  Taslak
                </button>
                {initialSiir?.tur === "amator" && (
                  <button
                    type="button"
                    onClick={() => setDurum("onay_bekliyor")}
                    className={`cursor-pointer px-3.5 py-1.5 font-mono text-xs transition-colors ${
                      durum === "onay_bekliyor"
                        ? "bg-[#1F242D] text-[#D4A359]"
                        : "text-[#8E929B] hover:text-[#EDE7DB]"
                    }`}
                  >
                    Onay Bekliyor
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDurum("yayinda")}
                  className={`cursor-pointer px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    durum === "yayinda"
                      ? "bg-[#D4A359]/20 text-[#D4A359]"
                      : "text-[#8E929B] hover:text-[#EDE7DB]"
                  }`}
                >
                  Yayında
                </button>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                <input
                  type="checkbox"
                  checked={oneCikan}
                  onChange={(e) => setOneCikan(e.target.checked)}
                  className="h-4 w-4 accent-[#D4A359]"
                />
                <span className="font-mono text-xs text-[#EDE7DB]/90">
                  Öne Çıkan Şiir
                </span>
              </label>
            </div>

            {initialSiir && (
              <div>
                {confirmDelete ? (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-1.5">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDelete}
                      className="cursor-pointer font-mono text-xs font-medium text-red-300 hover:text-red-200"
                    >
                      {deleting ? "Siliniyor..." : "Silmeyi Onayla"}
                    </button>
                    <span className="text-red-900">/</span>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="cursor-pointer font-mono text-xs text-[#8E929B] hover:text-[#EDE7DB]"
                    >
                      İptal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F242D] px-3 py-1.5 font-mono text-xs text-[#8E929B] transition-colors hover:border-red-900/70 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Şiiri Sil</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#1F242D] pt-6">
            <Link
              href="/yonetim"
              className="rounded-lg border border-[#1F242D] px-4 py-2.5 font-mono text-xs text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
            >
              Vazgeç
            </Link>

            {isEditing && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => persistPoem(false)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D4A359]/50 bg-[#0B0D10] px-4 py-2.5 font-mono text-xs text-[#D4A359] transition-colors hover:border-[#D4A359] hover:text-[#EDE7DB] disabled:opacity-60"
              >
                {savingMode === "stay" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Kaydet ve Kal</span>
              </button>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b] disabled:opacity-60"
            >
              {savingMode === "back" && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>
                {isEditing ? "Kaydet ve Panele Dön" : "Şiiri Kaydet"}
              </span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
