"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Feather,
  FileEdit,
  Heart,
  Lightbulb,
  Loader2,
  MessageSquarePlus,
  MessageSquareText,
  Pencil,
  Shield,
  Trash2,
  User,
  X,
} from "lucide-react";
import { PoemAudioInput } from "@/components/PoemAudioInput";
import { createClient } from "@/lib/supabase/client";
import type {
  DizeNotu,
  KatkiTuru,
  Profil,
  Siir,
  SiirDurum,
  SiirKatki,
} from "@/lib/types";
import {
  formatTurkishDate,
  getVersePreview,
  parseTagsInput,
} from "@/lib/utils";

export interface JoinedPoemRef {
  baslik: string;
  slug: string;
  yazar_adi: string | null;
  icerik?: string | null;
}

export interface DizeNotuWithPoem extends DizeNotu {
  siir: JoinedPoemRef | null;
}

export interface SiirKatkiWithPoem extends SiirKatki {
  siir: JoinedPoemRef | null;
}

interface PoetProfilePanelProps {
  initialProfil: Profil;
  userEmail: string;
  initialSiirler: Siir[];
  initialDizeNotlari: DizeNotuWithPoem[];
  initialKatkilar: SiirKatkiWithPoem[];
  initialStatusFilter?: "tumu" | SiirDurum;
}

type ProfileTab = "siirler" | "dize_notlari" | "katkilar";

interface PoemEditForm {
  baslik: string;
  icerik: string;
  yazim_saati: string;
  mekan: string;
  etiketlerInput: string;
  defter_notu: string;
  ses_url: string | null;
}

function extractFallbackLine(
  icerik: string | null | undefined,
  dizeNo: number
): string | null {
  if (!icerik) return null;
  const nonEmpty = icerik
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  return nonEmpty[dizeNo - 1] ?? null;
}

function getNoteBadgeClass(notTuru: string): string {
  if (notTuru === "Güçlü İmge") {
    return "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]";
  }
  if (notTuru === "Ritim & Ahenk") {
    return "border-sky-500/35 bg-sky-950/35 text-sky-300";
  }
  return "border-[#8E929B]/40 bg-[#0B0D10] text-[#EDE7DB]/80";
}

export function PoetProfilePanel({
  initialProfil,
  userEmail,
  initialSiirler,
  initialDizeNotlari,
  initialKatkilar,
  initialStatusFilter = "tumu",
}: PoetProfilePanelProps) {
  const router = useRouter();

  // Profile state
  const [profil, setProfil] = useState<Profil>(initialProfil);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [adSoyad, setAdSoyad] = useState(initialProfil.ad_soyad ?? "");
  const [mahlas, setMahlas] = useState(initialProfil.mahlas ?? "");
  const [biyografi, setBiyografi] = useState(initialProfil.biyografi ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Workshop data state
  const [siirler, setSiirler] = useState<Siir[]>(initialSiirler);
  const [dizeNotlari, setDizeNotlari] =
    useState<DizeNotuWithPoem[]>(initialDizeNotlari);
  const [katkilar, setKatkilar] =
    useState<SiirKatkiWithPoem[]>(initialKatkilar);

  // Navigation & Filter state
  const [activeTab, setActiveTab] = useState<ProfileTab>("siirler");
  const [siirFilter, setSiirFilter] = useState<"tumu" | SiirDurum>(
    initialStatusFilter
  );
  const [katkiFilter, setKatkiFilter] = useState<"tumu" | KatkiTuru>("tumu");

  // Pending/Draft poem edit modal
  const [editingPoem, setEditingPoem] = useState<Siir | null>(null);
  const [poemEditForm, setPoemEditForm] = useState<PoemEditForm | null>(null);
  const [savingPoem, setSavingPoem] = useState(false);

  // Delete confirmation & feedback
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const summary = useMemo(() => {
    const yayinda = siirler.filter((s) => s.durum === "yayinda").length;
    const onayBekliyor = siirler.filter(
      (s) => s.durum === "onay_bekliyor"
    ).length;
    const taslak = siirler.filter((s) => s.durum === "taslak").length;
    return {
      yayinda,
      onayBekliyor,
      taslak,
      dizeNotu: dizeNotlari.length,
      katki: katkilar.length,
    };
  }, [siirler, dizeNotlari.length, katkilar.length]);

  const filteredSiirler = useMemo(() => {
    if (siirFilter === "tumu") return siirler;
    return siirler.filter((s) => s.durum === siirFilter);
  }, [siirler, siirFilter]);

  const filteredKatkilar = useMemo(() => {
    if (katkiFilter === "tumu") return katkilar;
    return katkilar.filter((k) => k.katki_turu === katkiFilter);
  }, [katkilar, katkiFilter]);

  const displayName =
    profil.mahlas?.trim() || profil.ad_soyad?.trim() || userEmail || "Şair";
  const avatarInitial = displayName.charAt(0).toLocaleUpperCase("tr-TR");

  // --- Profile Update ---
  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const cleanedName = adSoyad.trim();
    const cleanedMahlas = mahlas.trim();
    const cleanedBio = biyografi.trim() || null;

    if (!cleanedName || !cleanedMahlas) {
      setFeedback({
        type: "error",
        text: "Ad Soyad ve Mahlas alanları boş bırakılamaz.",
      });
      return;
    }

    setSavingProfile(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from("profiller")
      .upsert(
        {
          id: profil.id,
          ad_soyad: cleanedName,
          mahlas: cleanedMahlas,
          biyografi: cleanedBio,
          rol: profil.rol,
        },
        { onConflict: "id" }
      )
      .select("*")
      .single();

    if (error) {
      setFeedback({
        type: "error",
        text: `Profil güncellenemedi: ${error.message}`,
      });
      setSavingProfile(false);
      return;
    }

    setProfil(data as Profil);
    setEditProfileOpen(false);
    setSavingProfile(false);
    setFeedback({
      type: "success",
      text: "Şair profiliniz güncellendi.",
    });
    router.refresh();
  };

  // --- Own Draft/Pending Poem Edit ---
  const openEditOwnPoem = (siir: Siir) => {
    setEditingPoem(siir);
    setPoemEditForm({
      baslik: siir.baslik,
      icerik: siir.icerik,
      yazim_saati: siir.yazim_saati || "02.17",
      mekan: siir.mekan ?? "",
      etiketlerInput: (siir.etiketler ?? []).join(", "),
      defter_notu: siir.defter_notu ?? "",
      ses_url: siir.ses_url ?? null,
    });
    setFeedback(null);
  };

  const handleSaveOwnPoem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingPoem || !poemEditForm) return;

    const cleanedTitle = poemEditForm.baslik.trim();
    const cleanedContent = poemEditForm.icerik.trim();
    if (!cleanedTitle || !cleanedContent) {
      setFeedback({
        type: "error",
        text: "Şiir başlığı ve dizeler boş bırakılamaz.",
      });
      return;
    }

    setSavingPoem(true);
    setFeedback(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("siirler")
      .update({
        baslik: cleanedTitle,
        icerik: cleanedContent,
        yazim_saati: poemEditForm.yazim_saati.trim() || "02.17",
        mekan: poemEditForm.mekan.trim() || null,
        etiketler: parseTagsInput(poemEditForm.etiketlerInput),
        defter_notu: poemEditForm.defter_notu.trim() || null,
        ses_url: poemEditForm.ses_url || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingPoem.id)
      .eq("yazar_id", profil.id)
      .select("*")
      .single();

    if (error) {
      setFeedback({
        type: "error",
        text: `Şiir güncellenemedi: ${error.message}`,
      });
      setSavingPoem(false);
      return;
    }

    const updated = data as Siir;
    setSiirler((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setEditingPoem(null);
    setPoemEditForm(null);
    setSavingPoem(false);
    setFeedback({
      type: "success",
      text: `"${updated.baslik}" güncellendi.`,
    });
    router.refresh();
  };

  // --- Delete Own Poem (Pending / Draft) ---
  const handleDeletePoem = async (siir: Siir) => {
    const key = `siir:${siir.id}`;
    setBusyKey(key);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("siirler")
      .delete()
      .eq("id", siir.id)
      .eq("yazar_id", profil.id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Şiir geri çekilemedi: ${error.message}`,
      });
    } else {
      setSiirler((prev) => prev.filter((item) => item.id !== siir.id));
      setFeedback({
        type: "success",
        text: `"${siir.baslik}" geri çekildi ve silindi.`,
      });
      router.refresh();
    }

    setConfirmDeleteKey(null);
    setBusyKey(null);
  };

  // --- Delete Line Note ---
  const handleDeleteLineNote = async (note: DizeNotuWithPoem) => {
    const key = `not:${note.id}`;
    setBusyKey(key);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("dize_notlari")
      .delete()
      .eq("id", note.id)
      .eq("kullanici_id", profil.id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Dize notu silinemedi: ${error.message}`,
      });
    } else {
      setDizeNotlari((prev) => prev.filter((item) => item.id !== note.id));
      setFeedback({
        type: "success",
        text: "Dize notunuz silindi.",
      });
      router.refresh();
    }

    setConfirmDeleteKey(null);
    setBusyKey(null);
  };

  // --- Delete Workshop Contribution ---
  const handleDeleteKatki = async (katki: SiirKatkiWithPoem) => {
    const key = `katki:${katki.id}`;
    setBusyKey(key);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("siir_katkilari")
      .delete()
      .eq("id", katki.id)
      .eq("kullanici_id", profil.id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Katkı silinemedi: ${error.message}`,
      });
    } else {
      setKatkilar((prev) => prev.filter((item) => item.id !== katki.id));
      setFeedback({
        type: "success",
        text: "Atölye katkınız silindi.",
      });
      router.refresh();
    }

    setConfirmDeleteKey(null);
    setBusyKey(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 sm:py-14 lg:px-10">
      {/* Page Intro */}
      <header className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-6">
        <div>
          <p className="font-mono text-[11px] tracking-[0.26em] text-[#D4A359] uppercase">
            02.17 Defteri &middot; Kişisel Atölye
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#EDE7DB] sm:text-4xl">
            Şair Köşem
          </h1>
        </div>
        <Link
          href="/siir-gonder"
          className="inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
        >
          <Feather className="h-3.5 w-3.5" />
          <span>Yeni Şiir Gönder</span>
        </Link>
      </header>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* ======================================================= */}
        {/* SOL SÜTUN: ŞAİR KİMLİĞİ & ATÖLYE ÖZETİ (lg:col-span-4)  */}
        {/* ======================================================= */}
        <aside
          aria-label="Şair kimliği ve özet"
          className="space-y-6 lg:sticky lg:top-24 lg:col-span-4"
        >
          {/* Şair Kartı */}
          <div className="relative overflow-hidden rounded-2xl border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#13161C]/95 p-6 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.88)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#D4A359]/[0.06] blur-3xl"
            />

            <div className="relative flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#D4A359]/50 bg-[#D4A359]/12 font-serif text-2xl font-medium text-[#D4A359]">
                {avatarInitial}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/40 bg-[#D4A359]/10 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#D4A359] uppercase">
                    {profil.rol === "admin" ? (
                      <>
                        <Shield className="h-2.5 w-2.5" />
                        Yönetici
                      </>
                    ) : (
                      <>
                        <User className="h-2.5 w-2.5" />
                        Şair
                      </>
                    )}
                  </span>
                </div>

                <h2 className="mt-2 truncate text-2xl font-medium text-[#EDE7DB]">
                  {profil.mahlas || profil.ad_soyad}
                </h2>
                <p className="truncate text-sm text-[#8E929B]">
                  {profil.ad_soyad}
                </p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#8E929B]/75">
                  {userEmail}
                </p>
              </div>
            </div>

            {/* Bio */}
            <div className="mt-5 border-t border-[#1F242D] pt-4">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#8E929B] uppercase">
                Biyografi
              </p>
              <p className="mt-2 whitespace-pre-line text-sm italic leading-relaxed text-[#EDE7DB]/85">
                {profil.biyografi?.trim()
                  ? profil.biyografi
                  : "Kendiniz ve şiir dünyanız hakkında kısa bir not ekleyebilirsiniz."}
              </p>

              {profil.created_at && (
                <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8E929B]">
                  <Calendar className="h-3 w-3 text-[#D4A359]" />
                  <span>Katılım: {formatTurkishDate(profil.created_at)}</span>
                </p>
              )}
            </div>

            {/* Expandable Edit Profile Form */}
            <div className="mt-5 border-t border-[#1F242D] pt-4">
              <button
                type="button"
                onClick={() => {
                  if (!editProfileOpen) {
                    setAdSoyad(profil.ad_soyad ?? "");
                    setMahlas(profil.mahlas ?? "");
                    setBiyografi(profil.biyografi ?? "");
                  }
                  setEditProfileOpen((prev) => !prev);
                }}
                aria-expanded={editProfileOpen}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2 font-mono text-xs text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
              >
                {editProfileOpen ? (
                  <>
                    <X className="h-3.5 w-3.5" />
                    <span>Düzenlemeyi Kapat</span>
                  </>
                ) : (
                  <>
                    <Pencil className="h-3.5 w-3.5 text-[#D4A359]" />
                    <span>Profili Düzenle</span>
                  </>
                )}
              </button>

              {editProfileOpen && (
                <form
                  onSubmit={handleSaveProfile}
                  className="mt-4 space-y-3.5 rounded-xl border border-[#1F242D] bg-[#0B0D10]/80 p-4"
                >
                  <div>
                    <label
                      htmlFor="profil_ad_soyad"
                      className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                    >
                      Ad Soyad *
                    </label>
                    <input
                      id="profil_ad_soyad"
                      type="text"
                      required
                      value={adSoyad}
                      onChange={(e) => setAdSoyad(e.target.value)}
                      className="w-full rounded-lg border border-[#1F242D] bg-[#13161C] px-3.5 py-2 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profil_mahlas"
                      className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                    >
                      Mahlas (Görünen Ad) *
                    </label>
                    <input
                      id="profil_mahlas"
                      type="text"
                      required
                      value={mahlas}
                      onChange={(e) => setMahlas(e.target.value)}
                      className="w-full rounded-lg border border-[#1F242D] bg-[#13161C] px-3.5 py-2 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profil_biyografi"
                      className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                    >
                      Biyografi
                    </label>
                    <textarea
                      id="profil_biyografi"
                      rows={3}
                      value={biyografi}
                      onChange={(e) => setBiyografi(e.target.value)}
                      placeholder="Şiir yolculuğunuzdan kısa bir satır..."
                      className="w-full rounded-lg border border-[#1F242D] bg-[#13161C] px-3.5 py-2 text-sm italic leading-relaxed text-[#EDE7DB] placeholder:text-[#8E929B]/50 focus:border-[#D4A359]/70 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b] disabled:opacity-60"
                  >
                    {savingProfile ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    <span>Kaydet</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* 4-Box Atölye Özeti */}
          <div className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 p-5">
            <p className="mb-3.5 font-mono text-[10px] tracking-[0.22em] text-[#D4A359] uppercase">
              Atölye Özeti
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("siirler");
                  setSiirFilter("yayinda");
                }}
                className="cursor-pointer rounded-xl border border-[#1F242D] bg-[#0B0D10]/80 p-3.5 text-left transition-colors hover:border-[#D4A359]/50"
              >
                <p className="font-mono text-2xl font-medium text-[#EDE7DB]">
                  {summary.yayinda}
                </p>
                <p className="mt-1 font-mono text-[10px] leading-snug text-[#8E929B]">
                  Yayındaki Şiirlerim
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("siirler");
                  setSiirFilter("onay_bekliyor");
                }}
                className="cursor-pointer rounded-xl border border-[#1F242D] bg-[#0B0D10]/80 p-3.5 text-left transition-colors hover:border-[#D4A359]/50"
              >
                <p className="font-mono text-2xl font-medium text-[#D4A359]">
                  {summary.onayBekliyor}
                </p>
                <p className="mt-1 font-mono text-[10px] leading-snug text-[#8E929B]">
                  Onay Bekleyenler
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("dize_notlari")}
                className="cursor-pointer rounded-xl border border-[#1F242D] bg-[#0B0D10]/80 p-3.5 text-left transition-colors hover:border-[#D4A359]/50"
              >
                <p className="font-mono text-2xl font-medium text-[#EDE7DB]">
                  {summary.dizeNotu}
                </p>
                <p className="mt-1 font-mono text-[10px] leading-snug text-[#8E929B]">
                  Dize Notlarım
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("katkilar")}
                className="cursor-pointer rounded-xl border border-[#1F242D] bg-[#0B0D10]/80 p-3.5 text-left transition-colors hover:border-[#D4A359]/50"
              >
                <p className="font-mono text-2xl font-medium text-[#EDE7DB]">
                  {summary.katki}
                </p>
                <p className="mt-1 font-mono text-[10px] leading-snug text-[#8E929B]">
                  Devam / Eleştiri Katkılarım
                </p>
              </button>
            </div>
          </div>
        </aside>

        {/* ======================================================= */}
        {/* SAĞ SÜTUN: 3 SEKMELİ KİŞİSEL ATÖLYE (lg:col-span-8)     */}
        {/* ======================================================= */}
        <section className="min-w-0 lg:col-span-8">
          {/* Feedback Banner */}
          {feedback && (
            <div
              role={feedback.type === "error" ? "alert" : "status"}
              className={`mb-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 font-mono text-xs ${
                feedback.type === "success"
                  ? "border-[#D4A359]/45 bg-[#D4A359]/10 text-[#EDE7DB]"
                  : "border-red-900/60 bg-red-950/35 text-red-300"
              }`}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Bildirimi kapat"
                className="cursor-pointer text-[#8E929B] hover:text-[#EDE7DB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 3-Tab Switcher */}
          <div
            role="tablist"
            aria-label="Şair köşesi sekmeleri"
            className="mb-7 grid grid-cols-1 gap-2 rounded-xl border border-[#1F242D] bg-[#13161C]/95 p-1.5 sm:grid-cols-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "siirler"}
              onClick={() => setActiveTab("siirler")}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs transition-colors ${
                activeTab === "siirler"
                  ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                  : "border-transparent text-[#8E929B] hover:text-[#EDE7DB]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Şiirlerim</span>
              <span className="rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
                {siirler.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "dize_notlari"}
              onClick={() => setActiveTab("dize_notlari")}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs transition-colors ${
                activeTab === "dize_notlari"
                  ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                  : "border-transparent text-[#8E929B] hover:text-[#EDE7DB]"
              }`}
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>Dize Notlarım</span>
              <span className="rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
                {dizeNotlari.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "katkilar"}
              onClick={() => setActiveTab("katkilar")}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs transition-colors ${
                activeTab === "katkilar"
                  ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                  : "border-transparent text-[#8E929B] hover:text-[#EDE7DB]"
              }`}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              <span>Atölye Katkılarım</span>
              <span className="rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
                {katkilar.length}
              </span>
            </button>
          </div>

          {/* ===================================================== */}
          {/* TAB 1: ŞİİRLERİM                                      */}
          {/* ===================================================== */}
          {activeTab === "siirler" && (
            <div role="tabpanel">
              {/* Status Filter Pills */}
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "tumu", label: `Tümü (${siirler.length})` },
                    { id: "yayinda", label: `Yayında (${summary.yayinda})` },
                    {
                      id: "onay_bekliyor",
                      label: `Onay Bekleyenler (${summary.onayBekliyor})`,
                    },
                    { id: "taslak", label: `Taslaklar (${summary.taslak})` },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setSiirFilter(pill.id)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                      siirFilter === pill.id
                        ? "border-[#D4A359] bg-[#D4A359]/12 text-[#D4A359]"
                        : "border-[#1F242D] bg-[#13161C] text-[#8E929B] hover:border-[#8E929B]/50 hover:text-[#EDE7DB]"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {filteredSiirler.length === 0 ? (
                <div className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
                  <Feather className="mx-auto h-7 w-7 text-[#D4A359]/70" />
                  <p className="mt-4 text-lg italic text-[#EDE7DB]/85">
                    {siirler.length === 0
                      ? "Henüz deftere eklediğiniz bir şiir bulunmuyor."
                      : "Bu durum filtresinde şiiriniz bulunmuyor."}
                  </p>
                  {siirler.length === 0 && (
                    <Link
                      href="/siir-gonder"
                      className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b]"
                    >
                      <Feather className="h-3.5 w-3.5" />
                      <span>İlk Şiirini Gönder</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {filteredSiirler.map((siir) => {
                    const preview = getVersePreview(siir.icerik, 3);
                    const deleteKey = `siir:${siir.id}`;
                    const isConfirming = confirmDeleteKey === deleteKey;
                    const isBusy = busyKey === deleteKey;

                    return (
                      <article
                        key={siir.id}
                        className="flex flex-col justify-between rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/45 bg-[#13161C]/90 p-5 transition-all hover:border-[#D4A359]/55 hover:border-l-[#D4A359]"
                      >
                        <div>
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            {siir.durum === "yayinda" && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-emerald-300 uppercase">
                                <CheckCircle2 className="h-3 w-3" />
                                Yayında
                              </span>
                            )}
                            {siir.durum === "onay_bekliyor" && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/50 bg-[#D4A359]/12 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#D4A359] uppercase">
                                <Clock className="h-3 w-3" />
                                Onay Bekliyor
                              </span>
                            )}
                            {siir.durum === "taslak" && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#1F242D] bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#8E929B] uppercase">
                                <FileEdit className="h-3 w-3" />
                                Taslak
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8E929B]">
                              <Eye className="h-3 w-3" />
                              {siir.okunma_sayisi ?? 0}
                            </span>
                          </div>

                          <h3 className="text-xl font-medium text-[#EDE7DB]">
                            {siir.baslik}
                          </h3>
                          <p className="mt-1 font-mono text-[11px] text-[#8E929B]">
                            {formatTurkishDate(siir.created_at)}
                          </p>

                          <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/80">
                            {preview.text}
                            {preview.truncated ? "\n…" : ""}
                          </p>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#1F242D] pt-4">
                          {siir.durum === "yayinda" ? (
                            <Link
                              href={`/siir/${siir.slug}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4A359]/50 bg-[#D4A359]/10 px-3.5 py-1.5 font-mono text-xs text-[#D4A359] transition-colors hover:border-[#D4A359] hover:bg-[#D4A359]/20"
                            >
                              <span>Şiire Git</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditOwnPoem(siir)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4A359]/50 bg-[#D4A359]/10 px-3 py-1.5 font-mono text-xs text-[#D4A359] transition-colors hover:border-[#D4A359] hover:bg-[#D4A359]/20"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>Düzenle</span>
                              </button>

                              {isConfirming ? (
                                <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/70 bg-red-950/40 px-2.5 py-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleDeletePoem(siir)}
                                    className="cursor-pointer font-mono text-[11px] font-medium text-red-300"
                                  >
                                    {isBusy ? "Siliniyor..." : "Silmeyi Onayla"}
                                  </button>
                                  <span className="text-red-900">/</span>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteKey(null)}
                                    className="cursor-pointer font-mono text-[11px] text-[#8E929B]"
                                  >
                                    İptal
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(deleteKey)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-1.5 font-mono text-xs text-[#8E929B] transition-colors hover:border-red-900/70 hover:text-red-400"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Geri Çek (Sil)</span>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 2: DİZE NOTLARIM                                  */}
          {/* ===================================================== */}
          {activeTab === "dize_notlari" && (
            <div role="tabpanel">
              {dizeNotlari.length === 0 ? (
                <div className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
                  <MessageSquarePlus className="mx-auto h-7 w-7 text-[#D4A359]/70" />
                  <p className="mt-4 text-lg italic text-[#EDE7DB]/85">
                    Henüz herhangi bir dizeye satır içi atölye notu
                    bırakmadınız.
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#8E929B]">
                    Şiir okuma sayfalarında dizelerin üzerine tıklayarak not
                    ekleyebilirsiniz.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {dizeNotlari.map((note) => {
                    const quotedLine =
                      note.secili_dize?.trim() ||
                      extractFallbackLine(note.siir?.icerik, note.dize_no);
                    const deleteKey = `not:${note.id}`;
                    const isConfirming = confirmDeleteKey === deleteKey;
                    const isBusy = busyKey === deleteKey;

                    return (
                      <article
                        key={note.id}
                        className="rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/45 bg-[#13161C]/90 p-5 sm:p-6"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${getNoteBadgeClass(
                                note.not_turu
                              )}`}
                            >
                              {note.not_turu}
                            </span>
                            <span className="font-mono text-[11px] text-[#8E929B]">
                              Dize #{note.dize_no}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-[#8E929B]">
                            {formatTurkishDate(note.created_at)}
                          </span>
                        </div>

                        {note.siir && (
                          <p className="font-mono text-xs text-[#EDE7DB]/90">
                            <span className="text-[#D4A359]">
                              {note.siir.baslik}
                            </span>
                            {note.siir.yazar_adi && (
                              <span className="text-[#8E929B]">
                                {" "}
                                &middot; {note.siir.yazar_adi}
                              </span>
                            )}
                          </p>
                        )}

                        {quotedLine && (
                          <blockquote className="mt-3 rounded-lg border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#0B0D10]/75 px-4 py-2.5 font-serif text-sm italic leading-relaxed text-[#EDE7DB]/90">
                            “{quotedLine}”
                          </blockquote>
                        )}

                        <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]">
                          {note.yorum}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1F242D] pt-3.5">
                          {note.siir ? (
                            <Link
                              href={`/siir/${note.siir.slug}`}
                              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
                            >
                              <span>Şiire Git</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          ) : (
                            <span />
                          )}

                          {isConfirming ? (
                            <div className="inline-flex items-center gap-2 rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteLineNote(note)}
                                className="cursor-pointer font-mono text-[11px] font-medium text-red-300"
                              >
                                {isBusy ? "Siliniyor..." : "Silmeyi Onayla"}
                              </button>
                              <span className="text-red-900">/</span>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="cursor-pointer font-mono text-[11px] text-[#8E929B]"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(deleteKey)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-1.5 font-mono text-[11px] text-[#8E929B] transition-colors hover:border-red-900/70 hover:text-red-400"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Notu Sil</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 3: ATÖLYE KATKILARIM                              */}
          {/* ===================================================== */}
          {activeTab === "katkilar" && (
            <div role="tabpanel">
              {/* Sub-filter Pills */}
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "tumu", label: `Tümü (${katkilar.length})` },
                    {
                      id: "devam_ettir",
                      label: `Devam Dizelerim (${
                        katkilar.filter((k) => k.katki_turu === "devam_ettir")
                          .length
                      })`,
                    },
                    {
                      id: "elestiri_begeni",
                      label: `Beğeni & Eleştirilerim (${
                        katkilar.filter(
                          (k) => k.katki_turu === "elestiri_begeni"
                        ).length
                      })`,
                    },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setKatkiFilter(pill.id)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                      katkiFilter === pill.id
                        ? "border-[#D4A359] bg-[#D4A359]/12 text-[#D4A359]"
                        : "border-[#1F242D] bg-[#13161C] text-[#8E929B] hover:border-[#8E929B]/50 hover:text-[#EDE7DB]"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {filteredKatkilar.length === 0 ? (
                <div className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
                  <MessageSquareText className="mx-auto h-7 w-7 text-[#D4A359]/70" />
                  <p className="mt-4 text-lg italic text-[#EDE7DB]/85">
                    {katkilar.length === 0
                      ? "Henüz şiir altlarına atölye katkısı bırakmadınız."
                      : "Bu alt filtrede katkınız bulunmuyor."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredKatkilar.map((katki) => {
                    const deleteKey = `katki:${katki.id}`;
                    const isConfirming = confirmDeleteKey === deleteKey;
                    const isBusy = busyKey === deleteKey;

                    return (
                      <article
                        key={katki.id}
                        className="rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/45 bg-[#13161C]/90 p-5 sm:p-6"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A359]/40 bg-[#D4A359]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#D4A359]">
                            {katki.katki_turu === "devam_ettir" ? (
                              <>
                                <Feather className="h-3 w-3" />
                                Devam Dizesi Önerisi
                              </>
                            ) : (
                              <>
                                <MessageSquareText className="h-3 w-3" />
                                Beğeni &amp; Eleştiri
                              </>
                            )}
                          </span>
                          <span className="font-mono text-[11px] text-[#8E929B]">
                            {formatTurkishDate(katki.created_at)}
                          </span>
                        </div>

                        {katki.siir && (
                          <p className="mb-3 font-mono text-xs text-[#EDE7DB]/90">
                            <span className="text-[#D4A359]">
                              {katki.siir.baslik}
                            </span>
                            {katki.siir.yazar_adi && (
                              <span className="text-[#8E929B]">
                                {" "}
                                &middot; {katki.siir.yazar_adi}
                              </span>
                            )}
                          </p>
                        )}

                        {katki.katki_turu === "devam_ettir" ? (
                          <div className="rounded-lg border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#0B0D10]/80 px-5 py-4">
                            <p className="whitespace-pre-line font-serif text-base leading-relaxed text-[#EDE7DB]">
                              {katki.devam_dizeleri}
                            </p>
                          </div>
                        ) : (
                          <div className="grid gap-3 md:grid-cols-2">
                            <div className="rounded-lg border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#0B0D10]/80 p-4">
                              <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#D4A359] uppercase">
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
                              <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#8E929B] uppercase">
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
                        )}

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1F242D] pt-3.5">
                          {katki.siir ? (
                            <Link
                              href={`/siir/${katki.siir.slug}`}
                              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
                            >
                              <span>Şiire Git</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          ) : (
                            <span />
                          )}

                          {isConfirming ? (
                            <div className="inline-flex items-center gap-2 rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteKatki(katki)}
                                className="cursor-pointer font-mono text-[11px] font-medium text-red-300"
                              >
                                {isBusy ? "Siliniyor..." : "Silmeyi Onayla"}
                              </button>
                              <span className="text-red-900">/</span>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="cursor-pointer font-mono text-[11px] text-[#8E929B]"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(deleteKey)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-1.5 font-mono text-[11px] text-[#8E929B] transition-colors hover:border-red-900/70 hover:text-red-400"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Katkıyı Sil</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Modal: Edit Own Pending / Draft Poem */}
      {editingPoem && poemEditForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Şiiri Düzenle"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => {
            setEditingPoem(null);
            setPoemEditForm(null);
          }}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#1F242D] bg-[#13161C] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1F242D] px-6 py-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#D4A359] uppercase">
                  Şair Köşem &middot; Düzenleme
                </p>
                <h3 className="mt-0.5 text-lg font-medium text-[#EDE7DB]">
                  {editingPoem.baslik}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingPoem(null);
                  setPoemEditForm(null);
                }}
                aria-label="Düzenleme penceresini kapat"
                className="cursor-pointer rounded-lg border border-[#1F242D] bg-[#0B0D10] p-1.5 text-[#8E929B] hover:text-[#EDE7DB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveOwnPoem}
              className="space-y-4 overflow-y-auto p-6"
            >
              <div>
                <label
                  htmlFor="edit_own_baslik"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                >
                  Başlık *
                </label>
                <input
                  id="edit_own_baslik"
                  type="text"
                  required
                  value={poemEditForm.baslik}
                  onChange={(e) =>
                    setPoemEditForm((prev) =>
                      prev ? { ...prev, baslik: e.target.value } : prev
                    )
                  }
                  className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-base text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit_own_icerik"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                >
                  Dizeler *
                </label>
                <textarea
                  id="edit_own_icerik"
                  rows={10}
                  required
                  value={poemEditForm.icerik}
                  onChange={(e) =>
                    setPoemEditForm((prev) =>
                      prev ? { ...prev, icerik: e.target.value } : prev
                    )
                  }
                  className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 font-serif text-base leading-relaxed text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="edit_own_saat"
                    className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                  >
                    Yazım Saati
                  </label>
                  <input
                    id="edit_own_saat"
                    type="text"
                    value={poemEditForm.yazim_saati}
                    onChange={(e) =>
                      setPoemEditForm((prev) =>
                        prev ? { ...prev, yazim_saati: e.target.value } : prev
                      )
                    }
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-2 font-mono text-xs text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit_own_mekan"
                    className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                  >
                    Mekân
                  </label>
                  <input
                    id="edit_own_mekan"
                    type="text"
                    value={poemEditForm.mekan}
                    onChange={(e) =>
                      setPoemEditForm((prev) =>
                        prev ? { ...prev, mekan: e.target.value } : prev
                      )
                    }
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-2 text-xs text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit_own_etiketler"
                    className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                  >
                    Etiketler
                  </label>
                  <input
                    id="edit_own_etiketler"
                    type="text"
                    value={poemEditForm.etiketlerInput}
                    onChange={(e) =>
                      setPoemEditForm((prev) =>
                        prev
                          ? { ...prev, etiketlerInput: e.target.value }
                          : prev
                      )
                    }
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-2 font-mono text-xs text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit_own_not"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                >
                  02.17 Notu
                </label>
                <textarea
                  id="edit_own_not"
                  rows={2}
                  value={poemEditForm.defter_notu}
                  onChange={(e) =>
                    setPoemEditForm((prev) =>
                      prev ? { ...prev, defter_notu: e.target.value } : prev
                    )
                  }
                  className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2 text-sm italic text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                />
              </div>

              <PoemAudioInput
                value={poemEditForm.ses_url}
                onChange={(url) =>
                  setPoemEditForm((prev) =>
                    prev ? { ...prev, ses_url: url } : prev
                  )
                }
                userId={profil.id}
              />

              <div className="flex justify-end gap-2.5 border-t border-[#1F242D] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPoem(null);
                    setPoemEditForm(null);
                  }}
                  className="cursor-pointer rounded-lg border border-[#1F242D] px-4 py-2 font-mono text-xs text-[#8E929B] hover:text-[#EDE7DB]"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={savingPoem}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b] disabled:opacity-60"
                >
                  {savingPoem && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>Değişiklikleri Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
