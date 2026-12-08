"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileEdit,
  Inbox,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profil, Siir, SiirDurum, UstaSiir } from "@/lib/types";
import {
  formatStamp,
  normalizeTurkish,
  parseTagsInput,
  slugifyTurkish,
} from "@/lib/utils";

interface AdminPanelProps {
  adminProfil: Profil;
  userEmail: string;
  initialSiirler: Siir[];
  initialUstaSiirler: UstaSiir[];
}

type AdminSection = "benim" | "amator" | "usta";

interface PoemEditorState {
  baslik: string;
  slug: string;
  icerik: string;
  defter_notu: string;
  yazim_saati: string;
  mekan: string;
  etiketlerInput: string;
  durum: "taslak" | "yayinda";
  one_cikan: boolean;
}

const EMPTY_POEM_EDITOR: PoemEditorState = {
  baslik: "",
  slug: "",
  icerik: "",
  defter_notu: "",
  yazim_saati: "02.17",
  mekan: "",
  etiketlerInput: "",
  durum: "taslak",
  one_cikan: false,
};

interface UstaEditorState {
  sair_adi: string;
  siir_basligi: string;
  dizeler: string;
  not_bilgisi: string;
  sira_no: string;
}

const EMPTY_USTA_EDITOR: UstaEditorState = {
  sair_adi: "",
  siir_basligi: "",
  dizeler: "",
  not_bilgisi: "",
  sira_no: "",
};

export function AdminPanel({
  adminProfil,
  userEmail,
  initialSiirler,
  initialUstaSiirler,
}: AdminPanelProps) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>("benim");

  const [siirler, setSiirler] = useState<Siir[]>(initialSiirler);
  const [ustaSiirler, setUstaSiirler] =
    useState<UstaSiir[]>(initialUstaSiirler);

  // Filters
  const [benimFilter, setBenimFilter] = useState<"tumu" | "yayinda" | "taslak">(
    "tumu"
  );
  const [amatorFilter, setAmatorFilter] = useState<"tumu" | SiirDurum>(
    "onay_bekliyor"
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Poem Editor (tur = 'benim')
  const [poemEditorOpen, setPoemEditorOpen] = useState(false);
  const [editingPoemId, setEditingPoemId] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [poemForm, setPoemForm] = useState<PoemEditorState>(EMPTY_POEM_EDITOR);

  // Usta Quote Editor
  const [ustaEditorOpen, setUstaEditorOpen] = useState(false);
  const [editingUstaId, setEditingUstaId] = useState<string | null>(null);
  const [ustaForm, setUstaForm] = useState<UstaEditorState>(EMPTY_USTA_EDITOR);

  // Action states
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const adminAuthorName =
    adminProfil.mahlas?.trim() || adminProfil.ad_soyad?.trim() || "02.17";

  const benimSiirler = useMemo(
    () => siirler.filter((s) => s.tur !== "amator"),
    [siirler]
  );

  const amatorSiirler = useMemo(
    () => siirler.filter((s) => s.tur === "amator"),
    [siirler]
  );

  const pendingAmatorCount = useMemo(
    () => amatorSiirler.filter((s) => s.durum === "onay_bekliyor").length,
    [amatorSiirler]
  );

  const visibleBenim = useMemo(() => {
    const q = normalizeTurkish(searchQuery);
    return benimSiirler.filter((siir) => {
      if (benimFilter !== "tumu" && siir.durum !== benimFilter) return false;
      if (!q) return true;
      return (
        normalizeTurkish(siir.baslik).includes(q) ||
        normalizeTurkish(siir.slug).includes(q) ||
        normalizeTurkish(siir.icerik).includes(q)
      );
    });
  }, [benimSiirler, benimFilter, searchQuery]);

  const visibleAmator = useMemo(() => {
    const q = normalizeTurkish(searchQuery);
    return amatorSiirler.filter((siir) => {
      if (amatorFilter !== "tumu" && siir.durum !== amatorFilter) return false;
      if (!q) return true;
      return (
        normalizeTurkish(siir.baslik).includes(q) ||
        normalizeTurkish(siir.icerik).includes(q) ||
        normalizeTurkish(siir.yazar_adi ?? "").includes(q)
      );
    });
  }, [amatorSiirler, amatorFilter, searchQuery]);

  const parsedTagPreview = useMemo(
    () => parseTagsInput(poemForm.etiketlerInput),
    [poemForm.etiketlerInput]
  );

  const showMessage = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
  };

  // --- Benim Şiirlerim CRUD ---
  const openNewPoemEditor = () => {
    setSection("benim");
    setEditingPoemId(null);
    setSlugManuallyEdited(false);
    setPoemForm(EMPTY_POEM_EDITOR);
    setFeedback(null);
    setPoemEditorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditPoemEditor = (siir: Siir) => {
    setEditingPoemId(siir.id);
    setSlugManuallyEdited(true);
    setPoemForm({
      baslik: siir.baslik,
      slug: siir.slug,
      icerik: siir.icerik,
      defter_notu: siir.defter_notu ?? "",
      yazim_saati: siir.yazim_saati || "02.17",
      mekan: siir.mekan ?? "",
      etiketlerInput: (siir.etiketler ?? []).join(", "),
      durum: siir.durum === "yayinda" ? "yayinda" : "taslak",
      one_cikan: siir.one_cikan,
    });
    setFeedback(null);
    setPoemEditorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closePoemEditor = () => {
    setPoemEditorOpen(false);
    setEditingPoemId(null);
    setSlugManuallyEdited(false);
    setPoemForm(EMPTY_POEM_EDITOR);
  };

  const handleSavePoem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const cleanedTitle = poemForm.baslik.trim();
    const cleanedSlug = slugifyTurkish(poemForm.slug.trim() || cleanedTitle);
    const cleanedContent = poemForm.icerik.trim();

    if (!cleanedTitle || !cleanedSlug || !cleanedContent) {
      showMessage("error", "Başlık, slug ve dizeler boş bırakılamaz.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const payload = {
      baslik: cleanedTitle,
      slug: cleanedSlug,
      icerik: cleanedContent,
      defter_notu: poemForm.defter_notu.trim() || null,
      yazim_saati: poemForm.yazim_saati.trim() || "02.17",
      mekan: poemForm.mekan.trim() || null,
      etiketler: parseTagsInput(poemForm.etiketlerInput),
      durum: poemForm.durum,
      one_cikan: poemForm.one_cikan,
      tur: "benim" as const,
      yazar_id: adminProfil.id,
      yazar_adi: adminAuthorName,
      updated_at: new Date().toISOString(),
    };

    if (editingPoemId) {
      const { data, error } = await supabase
        .from("siirler")
        .update(payload)
        .eq("id", editingPoemId)
        .select("*")
        .single();

      if (error) {
        showMessage(
          "error",
          error.code === "23505"
            ? "Bu slug zaten başka bir şiirde kullanılıyor."
            : `Güncelleme hatası: ${error.message}`
        );
        setSaving(false);
        return;
      }

      const updated = data as Siir;
      setSiirler((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      closePoemEditor();
      showMessage("success", `"${updated.baslik}" güncellendi.`);
    } else {
      const { data, error } = await supabase
        .from("siirler")
        .insert(payload)
        .select("*")
        .single();

      if (error) {
        showMessage(
          "error",
          error.code === "23505"
            ? "Bu slug zaten başka bir şiirde kullanılıyor."
            : `Kayıt hatası: ${error.message}`
        );
        setSaving(false);
        return;
      }

      const inserted = data as Siir;
      setSiirler((prev) => [inserted, ...prev]);
      closePoemEditor();
      showMessage("success", `"${inserted.baslik}" deftere eklendi.`);
    }

    setSaving(false);
    router.refresh();
  };

  const handleSetPoemStatus = async (
    siir: Siir,
    nextStatus: SiirDurum,
    successText: string
  ) => {
    setBusyId(siir.id);
    setFeedback(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("siirler")
      .update({
        durum: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", siir.id)
      .select("*")
      .single();

    if (error) {
      showMessage("error", `Durum güncellenemedi: ${error.message}`);
    } else {
      const updated = data as Siir;
      setSiirler((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showMessage("success", successText);
      router.refresh();
    }

    setBusyId(null);
  };

  const handleToggleFeatured = async (siir: Siir) => {
    setBusyId(siir.id);
    setFeedback(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("siirler")
      .update({
        one_cikan: !siir.one_cikan,
        updated_at: new Date().toISOString(),
      })
      .eq("id", siir.id)
      .select("*")
      .single();

    if (error) {
      showMessage("error", `Öne çıkarma güncellenemedi: ${error.message}`);
    } else {
      const updated = data as Siir;
      setSiirler((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showMessage(
        "success",
        updated.one_cikan
          ? `"${updated.baslik}" öne çıkarıldı.`
          : `"${updated.baslik}" öne çıkanlardan kaldırıldı.`
      );
      router.refresh();
    }

    setBusyId(null);
  };

  const handleDeletePoem = async (siir: Siir) => {
    setBusyId(siir.id);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase.from("siirler").delete().eq("id", siir.id);

    if (error) {
      showMessage("error", `Silme hatası: ${error.message}`);
    } else {
      setSiirler((prev) => prev.filter((item) => item.id !== siir.id));
      if (editingPoemId === siir.id) closePoemEditor();
      showMessage("success", `"${siir.baslik}" kalıcı olarak silindi.`);
      router.refresh();
    }

    setConfirmDeleteId(null);
    setBusyId(null);
  };

  // --- Usta Şairlerden Seçkiler CRUD ---
  const openNewUstaEditor = () => {
    const nextOrder =
      ustaSiirler.reduce((max, item) => Math.max(max, item.sira_no ?? 0), 0) +
      1;
    setEditingUstaId(null);
    setUstaForm({
      ...EMPTY_USTA_EDITOR,
      sira_no: String(nextOrder),
    });
    setFeedback(null);
    setUstaEditorOpen(true);
  };

  const openEditUstaEditor = (usta: UstaSiir) => {
    setEditingUstaId(usta.id);
    setUstaForm({
      sair_adi: usta.sair_adi,
      siir_basligi: usta.siir_basligi,
      dizeler: usta.dizeler,
      not_bilgisi: usta.not_bilgisi ?? "",
      sira_no: usta.sira_no != null ? String(usta.sira_no) : "",
    });
    setFeedback(null);
    setUstaEditorOpen(true);
  };

  const closeUstaEditor = () => {
    setUstaEditorOpen(false);
    setEditingUstaId(null);
    setUstaForm(EMPTY_USTA_EDITOR);
  };

  const handleSaveUsta = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const sairAdi = ustaForm.sair_adi.trim();
    const siirBasligi = ustaForm.siir_basligi.trim();
    const dizeler = ustaForm.dizeler.trim();
    const parsedOrder = ustaForm.sira_no.trim()
      ? Number.parseInt(ustaForm.sira_no.trim(), 10)
      : null;

    if (!sairAdi || !siirBasligi || !dizeler) {
      showMessage("error", "Şair adı, eser adı ve dizeler zorunludur.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const payload = {
      sair_adi: sairAdi,
      siir_basligi: siirBasligi,
      dizeler,
      not_bilgisi: ustaForm.not_bilgisi.trim() || null,
      sira_no: Number.isNaN(parsedOrder) ? null : parsedOrder,
    };

    if (editingUstaId) {
      const { data, error } = await supabase
        .from("usta_siirler")
        .update(payload)
        .eq("id", editingUstaId)
        .select("*")
        .single();

      if (error) {
        showMessage("error", `Seçki güncellenemedi: ${error.message}`);
        setSaving(false);
        return;
      }

      const updated = data as UstaSiir;
      setUstaSiirler((prev) =>
        prev
          .map((item) => (item.id === updated.id ? updated : item))
          .sort((a, b) => (a.sira_no ?? 999) - (b.sira_no ?? 999))
      );
      closeUstaEditor();
      showMessage("success", `"${updated.siir_basligi}" alıntısı güncellendi.`);
    } else {
      const { data, error } = await supabase
        .from("usta_siirler")
        .insert(payload)
        .select("*")
        .single();

      if (error) {
        showMessage("error", `Seçki eklenemedi: ${error.message}`);
        setSaving(false);
        return;
      }

      const inserted = data as UstaSiir;
      setUstaSiirler((prev) =>
        [...prev, inserted].sort(
          (a, b) => (a.sira_no ?? 999) - (b.sira_no ?? 999)
        )
      );
      closeUstaEditor();
      showMessage(
        "success",
        `${inserted.sair_adi} — "${inserted.siir_basligi}" ana sayfa seçkilerine eklendi.`
      );
    }

    setSaving(false);
    router.refresh();
  };

  const handleDeleteUsta = async (usta: UstaSiir) => {
    setBusyId(usta.id);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("usta_siirler")
      .delete()
      .eq("id", usta.id);

    if (error) {
      showMessage("error", `Seçki silinemedi: ${error.message}`);
    } else {
      setUstaSiirler((prev) => prev.filter((item) => item.id !== usta.id));
      if (editingUstaId === usta.id) closeUstaEditor();
      showMessage("success", `"${usta.siir_basligi}" seçkilerden silindi.`);
      router.refresh();
    }

    setConfirmDeleteId(null);
    setBusyId(null);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/giris");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
      {/* Top Header */}
      <header className="mb-8 flex flex-col justify-between gap-6 border-b border-[#1F242D] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] tracking-[0.24em] text-[#D4A359] uppercase">
            Yönetici Masası &middot; {adminAuthorName} ({userEmail})
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#EDE7DB]">
            02.17 Yönetim Paneli
          </h1>
          <div className="mt-3 flex flex-wrap gap-4 font-mono text-xs text-[#8E929B]">
            <span>Şiirlerim: {benimSiirler.length}</span>
            <span className="text-[#D4A359]">
              Onay Bekleyenler: {pendingAmatorCount}
            </span>
            <span>Usta Seçkileri: {ustaSiirler.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openNewPoemEditor}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
          >
            <Plus className="h-4 w-4" />
            <span>Yeni Şiirim</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2.5 font-mono text-xs tracking-wider text-[#8E929B] transition-colors hover:border-[#8E929B]/50 hover:text-[#EDE7DB] disabled:opacity-60"
          >
            {signingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>Çıkış</span>
          </button>
        </div>
      </header>

      {/* Main Section Tabs */}
      <div
        role="tablist"
        aria-label="Yönetim sekmeleri"
        className="mb-8 grid grid-cols-1 gap-2 rounded-xl border border-[#1F242D] bg-[#13161C] p-1.5 sm:grid-cols-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === "benim"}
          onClick={() => {
            setSection("benim");
            setSearchQuery("");
            setFeedback(null);
          }}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs transition-colors ${
            section === "benim"
              ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
              : "border-transparent text-[#8E929B] hover:text-[#EDE7DB]"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Şiirlerim</span>
          <span className="rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
            {benimSiirler.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={section === "amator"}
          onClick={() => {
            setSection("amator");
            setSearchQuery("");
            setFeedback(null);
          }}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs transition-colors ${
            section === "amator"
              ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
              : "border-transparent text-[#8E929B] hover:text-[#EDE7DB]"
          }`}
        >
          <Inbox className="h-3.5 w-3.5" />
          <span>Dizelerde Yeni Kaybolanlar</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] ${
              pendingAmatorCount > 0
                ? "bg-[#D4A359] text-[#0B0D10] font-semibold"
                : "bg-[#0B0D10]"
            }`}
          >
            {pendingAmatorCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={section === "usta"}
          onClick={() => {
            setSection("usta");
            setSearchQuery("");
            setFeedback(null);
          }}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs transition-colors ${
            section === "usta"
              ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
              : "border-transparent text-[#8E929B] hover:text-[#EDE7DB]"
          }`}
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>Usta Şair Seçkileri</span>
          <span className="rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
            {ustaSiirler.length}
          </span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mb-8 flex items-center justify-between gap-4 rounded-lg border px-4 py-3 font-mono text-xs ${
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

      {/* ========================================================= */}
      {/* SECTION 1: BENİM ŞİİRLERİM                                */}
      {/* ========================================================= */}
      {section === "benim" && (
        <div>
          {poemEditorOpen && (
            <section
              aria-label={editingPoemId ? "Şiiri Düzenle" : "Yeni Şiir Ekle"}
              className="mb-10 rounded-2xl border border-[#D4A359]/35 bg-[#13161C] p-6 sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between border-b border-[#1F242D] pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.2em] text-[#D4A359] uppercase">
                    Şiirlerim &middot;{" "}
                    {editingPoemId ? "Düzenleme" : "Yeni Kayıt"}
                  </p>
                  <h2 className="mt-1 text-xl font-medium text-[#EDE7DB]">
                    {editingPoemId ? "Şiiri Düzenle" : "Yeni Şiir Ekle"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closePoemEditor}
                  aria-label="Editörü kapat"
                  className="cursor-pointer rounded-lg border border-[#1F242D] p-2 text-[#8E929B] hover:text-[#EDE7DB]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSavePoem} className="space-y-6">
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
                      value={poemForm.baslik}
                      onChange={(e) =>
                        setPoemForm((prev) => ({
                          ...prev,
                          baslik: e.target.value,
                          slug: slugManuallyEdited
                            ? prev.slug
                            : slugifyTurkish(e.target.value),
                        }))
                      }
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
                        Slug *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setSlugManuallyEdited(false);
                          setPoemForm((prev) => ({
                            ...prev,
                            slug: slugifyTurkish(prev.baslik),
                          }));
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
                        value={poemForm.slug}
                        onChange={(e) => {
                          setSlugManuallyEdited(true);
                          setPoemForm((prev) => ({
                            ...prev,
                            slug: e.target.value,
                          }));
                        }}
                        onBlur={() =>
                          setPoemForm((prev) => ({
                            ...prev,
                            slug: slugifyTurkish(prev.slug || prev.baslik),
                          }))
                        }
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
                    rows={11}
                    required
                    value={poemForm.icerik}
                    onChange={(e) =>
                      setPoemForm((prev) => ({
                        ...prev,
                        icerik: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3.5 font-serif text-base leading-relaxed text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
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
                      value={poemForm.yazim_saati}
                      onChange={(e) =>
                        setPoemForm((prev) => ({
                          ...prev,
                          yazim_saati: e.target.value,
                        }))
                      }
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
                      value={poemForm.mekan}
                      onChange={(e) =>
                        setPoemForm((prev) => ({
                          ...prev,
                          mekan: e.target.value,
                        }))
                      }
                      placeholder="İstanbul"
                      className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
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
                      value={poemForm.etiketlerInput}
                      onChange={(e) =>
                        setPoemForm((prev) => ({
                          ...prev,
                          etiketlerInput: e.target.value,
                        }))
                      }
                      placeholder="gece, sessizlik"
                      className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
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
                    02.17 Notu
                  </label>
                  <textarea
                    id="defter_notu"
                    rows={3}
                    value={poemForm.defter_notu}
                    onChange={(e) =>
                      setPoemForm((prev) => ({
                        ...prev,
                        defter_notu: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 text-sm italic text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-[#1F242D] pt-6 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="inline-flex overflow-hidden rounded-lg border border-[#1F242D] bg-[#0B0D10]">
                      <button
                        type="button"
                        onClick={() =>
                          setPoemForm((prev) => ({ ...prev, durum: "taslak" }))
                        }
                        className={`cursor-pointer px-3 py-1.5 font-mono text-xs ${
                          poemForm.durum === "taslak"
                            ? "bg-[#1F242D] text-[#EDE7DB]"
                            : "text-[#8E929B]"
                        }`}
                      >
                        Taslak
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPoemForm((prev) => ({ ...prev, durum: "yayinda" }))
                        }
                        className={`cursor-pointer px-3 py-1.5 font-mono text-xs ${
                          poemForm.durum === "yayinda"
                            ? "bg-[#D4A359]/20 text-[#D4A359]"
                            : "text-[#8E929B]"
                        }`}
                      >
                        Yayında
                      </button>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                      <input
                        type="checkbox"
                        checked={poemForm.one_cikan}
                        onChange={(e) =>
                          setPoemForm((prev) => ({
                            ...prev,
                            one_cikan: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#D4A359]"
                      />
                      <span className="font-mono text-xs text-[#EDE7DB]/90">
                        Öne Çıkan Şiir
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={closePoemEditor}
                      className="cursor-pointer rounded-lg border border-[#1F242D] px-4 py-2 font-mono text-xs text-[#8E929B] hover:text-[#EDE7DB]"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b] disabled:opacity-60"
                    >
                      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>{editingPoemId ? "Güncelle" : "Kaydet"}</span>
                    </button>
                  </div>
                </div>
              </form>
            </section>
          )}

          {/* Filter Bar */}
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-lg border border-[#1F242D] bg-[#13161C] p-1">
              {(
                [
                  { id: "tumu", label: `Tümü (${benimSiirler.length})` },
                  {
                    id: "yayinda",
                    label: `Yayında (${
                      benimSiirler.filter((s) => s.durum === "yayinda").length
                    })`,
                  },
                  {
                    id: "taslak",
                    label: `Taslak (${
                      benimSiirler.filter((s) => s.durum === "taslak").length
                    })`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBenimFilter(tab.id)}
                  className={`cursor-pointer rounded-md px-3.5 py-1.5 font-mono text-xs ${
                    benimFilter === tab.id
                      ? "bg-[#1F242D] text-[#EDE7DB]"
                      : "text-[#8E929B] hover:text-[#EDE7DB]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Şiirlerimde ara..."
              className="w-full rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2 font-mono text-xs text-[#EDE7DB] placeholder:text-[#8E929B]/60 focus:border-[#D4A359]/60 focus:outline-none sm:w-64"
            />
          </div>

          {visibleBenim.length === 0 ? (
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C] px-8 py-14 text-center">
              <p className="text-base italic text-[#8E929B]">
                Bu filtrede şiir bulunamadı.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleBenim.map((siir) => {
                const isBusy = busyId === siir.id;
                const isConfirming = confirmDeleteId === siir.id;
                return (
                  <article
                    key={siir.id}
                    className="rounded-xl border border-[#1F242D] bg-[#13161C] p-5 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-wider uppercase ${
                              siir.durum === "yayinda"
                                ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                                : "border-[#1F242D] bg-[#0B0D10] text-[#8E929B]"
                            }`}
                          >
                            {siir.durum === "yayinda" ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <FileEdit className="h-3 w-3" />
                            )}
                            {siir.durum === "yayinda" ? "Yayında" : "Taslak"}
                          </span>
                          {siir.one_cikan && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/35 bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[10px] text-[#D4A359] uppercase">
                              <Sparkles className="h-3 w-3" />
                              Öne Çıkan
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8E929B]">
                            <Eye className="h-3 w-3" />
                            {siir.okunma_sayisi ?? 0}
                          </span>
                        </div>

                        <h3 className="truncate text-xl font-medium text-[#EDE7DB]">
                          {siir.baslik}
                        </h3>
                        <p className="mt-1 font-mono text-xs text-[#8E929B]">
                          {formatStamp(
                            siir.yazim_saati,
                            siir.created_at,
                            siir.mekan
                          )}{" "}
                          <span className="text-[#1F242D]">|</span> /siir/
                          {siir.slug}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleSetPoemStatus(
                              siir,
                              siir.durum === "yayinda" ? "taslak" : "yayinda",
                              siir.durum === "yayinda"
                                ? `"${siir.baslik}" taslağa çekildi.`
                                : `"${siir.baslik}" yayına alındı.`
                            )
                          }
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] disabled:opacity-50 ${
                            siir.durum !== "yayinda"
                              ? "border-[#D4A359]/60 bg-[#D4A359]/12 text-[#D4A359]"
                              : "border-[#1F242D] bg-[#0B0D10] text-[#8E929B] hover:text-[#EDE7DB]"
                          }`}
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>
                            {siir.durum === "yayinda"
                              ? "Taslağa Çek"
                              : "Yayına Al"}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleFeatured(siir)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] disabled:opacity-50 ${
                            siir.one_cikan
                              ? "border-[#D4A359]/50 bg-[#D4A359]/10 text-[#D4A359]"
                              : "border-[#1F242D] bg-[#0B0D10] text-[#8E929B] hover:text-[#EDE7DB]"
                          }`}
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Öne Çıkar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditPoemEditor(siir)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3 py-1.5 font-mono text-[11px] text-[#EDE7DB] hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Düzenle</span>
                        </button>

                        <Link
                          href={`/siir/${siir.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 text-[#8E929B] hover:text-[#EDE7DB]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>

                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/70 bg-red-950/40 px-2.5 py-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeletePoem(siir)}
                              className="cursor-pointer font-mono text-[11px] font-medium text-red-300"
                            >
                              Onayla
                            </button>
                            <span className="text-red-900">/</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer font-mono text-[11px] text-[#8E929B]"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(siir.id)}
                            className="inline-flex cursor-pointer items-center rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 text-[#8E929B] hover:border-red-900/70 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SECTION 2: AMATÖR ŞİİR ONAYLARI                           */}
      {/* ========================================================= */}
      {section === "amator" && (
        <div>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="inline-flex flex-wrap rounded-lg border border-[#1F242D] bg-[#13161C] p-1">
              {(
                [
                  {
                    id: "onay_bekliyor",
                    label: `Onay Bekleyen (${pendingAmatorCount})`,
                  },
                  {
                    id: "yayinda",
                    label: `Yayında (${
                      amatorSiirler.filter((s) => s.durum === "yayinda").length
                    })`,
                  },
                  {
                    id: "taslak",
                    label: `Reddedilen (${
                      amatorSiirler.filter((s) => s.durum === "taslak").length
                    })`,
                  },
                  { id: "tumu", label: `Tümü (${amatorSiirler.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAmatorFilter(tab.id)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 font-mono text-xs ${
                    amatorFilter === tab.id
                      ? "bg-[#1F242D] text-[#EDE7DB]"
                      : "text-[#8E929B] hover:text-[#EDE7DB]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Şair veya başlık ara..."
              className="w-full rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2 font-mono text-xs text-[#EDE7DB] placeholder:text-[#8E929B]/60 focus:border-[#D4A359]/60 focus:outline-none sm:w-64"
            />
          </div>

          {visibleAmator.length === 0 ? (
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C] px-8 py-14 text-center">
              <p className="text-base italic text-[#8E929B]">
                {amatorFilter === "onay_bekliyor"
                  ? "Şu anda onay bekleyen amatör şiir bulunmuyor."
                  : "Bu filtrede amatör şiir bulunmuyor."}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {visibleAmator.map((siir) => {
                const isBusy = busyId === siir.id;
                const isConfirming = confirmDeleteId === siir.id;

                return (
                  <article
                    key={siir.id}
                    className="rounded-xl border border-[#1F242D] bg-[#13161C] p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-[#1F242D] pb-4 sm:flex-row sm:items-start">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          {siir.durum === "onay_bekliyor" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/50 bg-[#D4A359]/12 px-2.5 py-0.5 font-mono text-[10px] text-[#D4A359] uppercase">
                              <Clock className="h-3 w-3" />
                              Onay Bekliyor
                            </span>
                          )}
                          {siir.durum === "yayinda" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300 uppercase">
                              <CheckCircle2 className="h-3 w-3" />
                              Yayında
                            </span>
                          )}
                          {siir.durum === "taslak" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#1F242D] bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[10px] text-[#8E929B] uppercase">
                              Reddedildi / Taslak
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 rounded-full border border-[#1F242D] bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[11px] text-[#EDE7DB]">
                            <User className="h-3 w-3 text-[#D4A359]" />
                            {siir.yazar_adi || "Anonim Şair"}
                          </span>
                        </div>

                        <h3 className="text-xl font-medium text-[#EDE7DB]">
                          {siir.baslik}
                        </h3>
                        <p className="mt-1 font-mono text-xs text-[#8E929B]">
                          {formatStamp(
                            siir.yazim_saati,
                            siir.created_at,
                            siir.mekan
                          )}{" "}
                          <span className="text-[#1F242D]">|</span> /siir/
                          {siir.slug}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {siir.durum !== "yayinda" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleSetPoemStatus(
                                siir,
                                "yayinda",
                                `"${siir.baslik}" onaylanarak Dizelerde Yeni Kaybolanlar bölümünde yayına alındı.`
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#D4A359] px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#0B0D10] transition-colors hover:bg-[#dfb16b] disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            <span>Onayla ve Yayına Al</span>
                          </button>
                        )}

                        {siir.durum !== "taslak" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleSetPoemStatus(
                                siir,
                                "taslak",
                                `"${siir.baslik}" reddedilerek taslak durumuna alındı.`
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-900/60 bg-red-950/30 px-3 py-1.5 font-mono text-[11px] text-red-300 transition-colors hover:border-red-700 disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>
                              {siir.durum === "yayinda"
                                ? "Yayından Kaldır"
                                : "Reddet"}
                            </span>
                          </button>
                        )}

                        <Link
                          href={`/siir/${siir.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 font-mono text-[11px] text-[#8E929B] hover:text-[#EDE7DB]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>

                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/70 bg-red-950/40 px-2.5 py-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeletePoem(siir)}
                              className="cursor-pointer font-mono text-[11px] font-medium text-red-300"
                            >
                              Kalıcı Sil
                            </button>
                            <span className="text-red-900">/</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer font-mono text-[11px] text-[#8E929B]"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(siir.id)}
                            title="Kalıcı olarak sil"
                            className="inline-flex cursor-pointer items-center rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 text-[#8E929B] hover:border-red-900/70 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Full poem preview for editorial review */}
                    <div className="mt-4 rounded-lg border border-[#1F242D] bg-[#0B0D10]/70 px-5 py-4">
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/90">
                        {siir.icerik}
                      </p>
                      {siir.defter_notu?.trim() && (
                        <p className="mt-4 border-t border-[#1F242D] pt-3 text-xs italic text-[#8E929B]">
                          <span className="font-mono not-italic text-[#D4A359]">
                            02.17 Notu:{" "}
                          </span>
                          {siir.defter_notu}
                        </p>
                      )}
                      {(siir.etiketler ?? []).length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {(siir.etiketler ?? []).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[#1F242D] px-2 py-0.5 font-mono text-[10px] text-[#8E929B]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SECTION 3: USTA ŞAİRLERDEN SEÇKİLER                       */}
      {/* ========================================================= */}
      {section === "usta" && (
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-medium text-[#EDE7DB]">
                Usta Şairlerden Seçkiler
              </h2>
              <p className="mt-1 text-sm italic text-[#8E929B]">
                Ana sayfada sergilenen klasik Türk ve dünya şiiri alıntılarını
                yönetin.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewUstaEditor}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b]"
            >
              <Plus className="h-4 w-4" />
              <span>Yeni Alıntı Ekle</span>
            </button>
          </div>

          {ustaEditorOpen && (
            <section className="mb-8 rounded-2xl border border-[#D4A359]/35 bg-[#13161C] p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-[#1F242D] pb-4">
                <h3 className="text-lg font-medium text-[#EDE7DB]">
                  {editingUstaId
                    ? "Usta Şair Alıntısını Düzenle"
                    : "Yeni Usta Şair Alıntısı"}
                </h3>
                <button
                  type="button"
                  onClick={closeUstaEditor}
                  className="cursor-pointer rounded-lg border border-[#1F242D] p-1.5 text-[#8E929B] hover:text-[#EDE7DB]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveUsta} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="sair_adi"
                      className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
                    >
                      Şair Adı *
                    </label>
                    <input
                      id="sair_adi"
                      type="text"
                      required
                      value={ustaForm.sair_adi}
                      onChange={(e) =>
                        setUstaForm((prev) => ({
                          ...prev,
                          sair_adi: e.target.value,
                        }))
                      }
                      placeholder="Örn. Cemal Süreya"
                      className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="siir_basligi"
                      className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
                    >
                      Eser / Şiir Başlığı *
                    </label>
                    <input
                      id="siir_basligi"
                      type="text"
                      required
                      value={ustaForm.siir_basligi}
                      onChange={(e) =>
                        setUstaForm((prev) => ({
                          ...prev,
                          siir_basligi: e.target.value,
                        }))
                      }
                      placeholder="Örn. Üvercinka"
                      className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sira_no"
                      className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
                    >
                      Sıra No
                    </label>
                    <input
                      id="sira_no"
                      type="number"
                      min={1}
                      value={ustaForm.sira_no}
                      onChange={(e) =>
                        setUstaForm((prev) => ({
                          ...prev,
                          sira_no: e.target.value,
                        }))
                      }
                      placeholder="1"
                      className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 font-mono text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="usta_dizeler"
                    className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
                  >
                    Alıntı Dizeler *
                  </label>
                  <textarea
                    id="usta_dizeler"
                    rows={5}
                    required
                    value={ustaForm.dizeler}
                    onChange={(e) =>
                      setUstaForm((prev) => ({
                        ...prev,
                        dizeler: e.target.value,
                      }))
                    }
                    placeholder="Kısa alıntı dizeleri..."
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 font-serif text-base italic leading-relaxed text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="not_bilgisi"
                    className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
                  >
                    Kısa Not (İsteğe bağlı)
                  </label>
                  <input
                    id="not_bilgisi"
                    type="text"
                    value={ustaForm.not_bilgisi}
                    onChange={(e) =>
                      setUstaForm((prev) => ({
                        ...prev,
                        not_bilgisi: e.target.value,
                      }))
                    }
                    placeholder="Örn. Gece ve yalnızlık üzerine"
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-2.5 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeUstaEditor}
                    className="cursor-pointer rounded-lg border border-[#1F242D] px-4 py-2 font-mono text-xs text-[#8E929B] hover:text-[#EDE7DB]"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b] disabled:opacity-60"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{editingUstaId ? "Güncelle" : "Seçkiye Ekle"}</span>
                  </button>
                </div>
              </form>
            </section>
          )}

          {ustaSiirler.length === 0 ? (
            <div className="rounded-xl border border-[#1F242D] bg-[#13161C] px-8 py-14 text-center">
              <p className="text-base italic text-[#8E929B]">
                Henüz usta şairlerden seçki eklenmemiş.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {ustaSiirler.map((usta) => {
                const isBusy = busyId === usta.id;
                const isConfirming = confirmDeleteId === usta.id;

                return (
                  <article
                    key={usta.id}
                    className="flex flex-col justify-between rounded-xl border border-[#1F242D] bg-[#13161C] p-6"
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-[#D4A359]">
                          #{usta.sira_no ?? "—"} &middot; {usta.siir_basligi}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditUstaEditor(usta)}
                            className="cursor-pointer rounded border border-[#1F242D] p-1.5 text-[#8E929B] hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                            title="Düzenle"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {isConfirming ? (
                            <div className="inline-flex items-center gap-1.5 rounded border border-red-900/70 bg-red-950/40 px-2 py-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteUsta(usta)}
                                className="cursor-pointer font-mono text-[10px] text-red-300"
                              >
                                Sil
                              </button>
                              <span className="text-red-900">/</span>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer font-mono text-[10px] text-[#8E929B]"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(usta.id)}
                              className="cursor-pointer rounded border border-[#1F242D] p-1.5 text-[#8E929B] hover:border-red-900/70 hover:text-red-400"
                              title="Sil"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="whitespace-pre-line text-sm italic leading-relaxed text-[#EDE7DB]/90">
                        “{usta.dizeler}”
                      </p>
                    </div>

                    <footer className="mt-5 border-t border-[#1F242D] pt-3">
                      <p className="text-sm font-medium text-[#EDE7DB]">
                        {usta.sair_adi}
                      </p>
                      {usta.not_bilgisi && (
                        <p className="mt-0.5 font-mono text-[11px] text-[#8E929B]">
                          {usta.not_bilgisi}
                        </p>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
