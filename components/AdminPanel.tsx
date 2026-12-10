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
  Flame,
  Inbox,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { IlhamCagrisi, Profil, Siir, SiirDurum, UstaSiir } from "@/lib/types";
import { formatStamp, formatTurkishDate, getVersePreview, normalizeTurkish } from "@/lib/utils";

interface AdminPanelProps {
  adminProfil: Profil;
  userEmail: string;
  initialSiirler: Siir[];
  initialUstaSiirler: UstaSiir[];
  initialIlhamlar: IlhamCagrisi[];
}

type AdminSection = "benim" | "amator" | "usta" | "ilham";

interface IlhamEditorState {
  baslik: string;
  ilham_dizesi: string;
  aciklama: string;
  aktif: boolean;
}

const EMPTY_ILHAM_EDITOR: IlhamEditorState = {
  baslik: "",
  ilham_dizesi: "",
  aciklama: "",
  aktif: true,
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
  initialIlhamlar,
}: AdminPanelProps) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>("benim");

  const [siirler, setSiirler] = useState<Siir[]>(initialSiirler);
  const [ustaSiirler, setUstaSiirler] =
    useState<UstaSiir[]>(initialUstaSiirler);
  const [ilhamlar, setIlhamlar] = useState<IlhamCagrisi[]>(initialIlhamlar);

  // Filters
  const [benimFilter, setBenimFilter] = useState<"tumu" | "yayinda" | "taslak">(
    "tumu"
  );
  const [amatorFilter, setAmatorFilter] = useState<"tumu" | SiirDurum>(
    "onay_bekliyor"
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Usta Quote Editor
  const [ustaEditorOpen, setUstaEditorOpen] = useState(false);
  const [editingUstaId, setEditingUstaId] = useState<string | null>(null);
  const [ustaForm, setUstaForm] = useState<UstaEditorState>(EMPTY_USTA_EDITOR);

  // İlham Editor
  const [ilhamEditorOpen, setIlhamEditorOpen] = useState(false);
  const [editingIlhamId, setEditingIlhamId] = useState<string | null>(null);
  const [ilhamForm, setIlhamForm] =
    useState<IlhamEditorState>(EMPTY_ILHAM_EDITOR);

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

  const showMessage = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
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

  // --- Haftalık İlham Çağrıları CRUD ---
  const openNewIlhamEditor = () => {
    setEditingIlhamId(null);
    setIlhamForm({
      ...EMPTY_ILHAM_EDITOR,
      baslik: `${ilhamlar.length + 1}. Hafta • `,
    });
    setFeedback(null);
    setIlhamEditorOpen(true);
  };

  const openEditIlhamEditor = (ilham: IlhamCagrisi) => {
    setEditingIlhamId(ilham.id);
    setIlhamForm({
      baslik: ilham.baslik,
      ilham_dizesi: ilham.ilham_dizesi,
      aciklama: ilham.aciklama ?? "",
      aktif: ilham.aktif,
    });
    setFeedback(null);
    setIlhamEditorOpen(true);
  };

  const closeIlhamEditor = () => {
    setIlhamEditorOpen(false);
    setEditingIlhamId(null);
    setIlhamForm(EMPTY_ILHAM_EDITOR);
  };

  const handleSaveIlham = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const baslik = ilhamForm.baslik.trim();
    const ilhamDizesi = ilhamForm.ilham_dizesi.trim();

    if (!baslik || !ilhamDizesi) {
      showMessage("error", "Çağrı başlığı ve ilham dizesi zorunludur.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    if (ilhamForm.aktif) {
      await supabase
        .from("ilham_cagrilari")
        .update({ aktif: false })
        .eq("aktif", true);
    }

    const payload = {
      baslik,
      ilham_dizesi: ilhamDizesi,
      aciklama: ilhamForm.aciklama.trim() || null,
      aktif: ilhamForm.aktif,
    };

    if (editingIlhamId) {
      const { data, error } = await supabase
        .from("ilham_cagrilari")
        .update(payload)
        .eq("id", editingIlhamId)
        .select("*")
        .single();

      if (error) {
        showMessage("error", `İlham çağrısı güncellenemedi: ${error.message}`);
        setSaving(false);
        return;
      }

      const updated = data as IlhamCagrisi;
      setIlhamlar((prev) =>
        prev.map((item) => {
          if (item.id === updated.id) return updated;
          return updated.aktif ? { ...item, aktif: false } : item;
        })
      );
      closeIlhamEditor();
      showMessage("success", `"${updated.baslik}" güncellendi.`);
    } else {
      const { data, error } = await supabase
        .from("ilham_cagrilari")
        .insert(payload)
        .select("*")
        .single();

      if (error) {
        showMessage("error", `İlham çağrısı eklenemedi: ${error.message}`);
        setSaving(false);
        return;
      }

      const inserted = data as IlhamCagrisi;
      setIlhamlar((prev) => [
        inserted,
        ...prev.map((item) =>
          inserted.aktif ? { ...item, aktif: false } : item
        ),
      ]);
      closeIlhamEditor();
      showMessage("success", `"${inserted.baslik}" ilham çağrısı eklendi.`);
    }

    setSaving(false);
    router.refresh();
  };

  const handleSetActiveIlham = async (target: IlhamCagrisi) => {
    setBusyId(target.id);
    setFeedback(null);

    const supabase = createClient();
    await supabase
      .from("ilham_cagrilari")
      .update({ aktif: false })
      .eq("aktif", true);

    const { data, error } = await supabase
      .from("ilham_cagrilari")
      .update({ aktif: true })
      .eq("id", target.id)
      .select("*")
      .single();

    if (error) {
      showMessage("error", `Aktif çağrı değiştirilemedi: ${error.message}`);
    } else {
      const updated = data as IlhamCagrisi;
      setIlhamlar((prev) =>
        prev.map((item) => ({
          ...item,
          aktif: item.id === updated.id,
        }))
      );
      showMessage("success", `"${updated.baslik}" aktif haftalık çağrı yapıldı.`);
      router.refresh();
    }

    setBusyId(null);
  };

  const handleDeleteIlham = async (ilham: IlhamCagrisi) => {
    setBusyId(ilham.id);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("ilham_cagrilari")
      .delete()
      .eq("id", ilham.id);

    if (error) {
      showMessage("error", `İlham çağrısı silinemedi: ${error.message}`);
    } else {
      setIlhamlar((prev) => prev.filter((item) => item.id !== ilham.id));
      if (editingIlhamId === ilham.id) closeIlhamEditor();
      showMessage("success", `"${ilham.baslik}" silindi.`);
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
    <div className="mx-auto max-w-7xl px-6 py-10 sm:py-12 lg:px-10">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* ======================================================= */}
        {/* SOL SÜTUN: SABİT KONTROL PANELİ (lg:col-span-3)          */}
        {/* ======================================================= */}
        <aside
          aria-label="Yönetim kontrol paneli"
          className="space-y-5 lg:sticky lg:top-24 lg:col-span-3"
        >
          {/* Identity & Primary CTA */}
          <div className="rounded-2xl border border-[#1F242D] border-l-2 border-l-[#D4A359] bg-[#13161C]/95 p-5 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.85)]">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#D4A359] uppercase">
                  Yönetici Masası
                </p>
                <h1 className="mt-1 truncate text-xl font-medium text-[#EDE7DB]">
                  {adminAuthorName}
                </h1>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#8E929B]">
                  {userEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                title="Çıkış Yap"
                className="shrink-0 cursor-pointer rounded-lg border border-[#1F242D] bg-[#0B0D10] p-2 text-[#8E929B] transition-colors hover:border-[#8E929B]/50 hover:text-[#EDE7DB] disabled:opacity-60"
              >
                {signingOut ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LogOut className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <Link
              href="/yonetim/siir/yeni"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
            >
              <Plus className="h-4 w-4" />
              <span>+ Yeni Şiirim</span>
            </Link>

            {/* Compact Stats Grid */}
            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#1F242D] pt-4 text-center">
              <div className="rounded-lg border border-[#1F242D]/80 bg-[#0B0D10]/70 px-2 py-2">
                <p className="font-mono text-base font-medium text-[#EDE7DB]">
                  {benimSiirler.length}
                </p>
                <p className="mt-0.5 font-mono text-[9px] tracking-wider text-[#8E929B] uppercase">
                  Şiirim
                </p>
              </div>
              <div className="rounded-lg border border-[#1F242D]/80 bg-[#0B0D10]/70 px-2 py-2">
                <p className="font-mono text-base font-medium text-[#D4A359]">
                  {pendingAmatorCount}
                </p>
                <p className="mt-0.5 font-mono text-[9px] tracking-wider text-[#8E929B] uppercase">
                  Onay
                </p>
              </div>
              <div className="rounded-lg border border-[#1F242D]/80 bg-[#0B0D10]/70 px-2 py-2">
                <p className="font-mono text-base font-medium text-[#EDE7DB]">
                  {ustaSiirler.length}
                </p>
                <p className="mt-0.5 font-mono text-[9px] tracking-wider text-[#8E929B] uppercase">
                  Usta
                </p>
              </div>
            </div>
          </div>

          {/* Main Category Tabs */}
          <div
            role="tablist"
            aria-label="Yönetim kategorileri"
            className="rounded-2xl border border-[#1F242D] bg-[#13161C]/90 p-3"
          >
            <p className="mb-2 px-2 font-mono text-[10px] tracking-[0.2em] text-[#8E929B] uppercase">
              Bölümler
            </p>
            <div className="space-y-1">
              <button
                type="button"
                role="tab"
                aria-selected={section === "benim"}
                onClick={() => {
                  setSection("benim");
                  setSearchQuery("");
                  setFeedback(null);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                  section === "benim"
                    ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                    : "border-transparent text-[#8E929B] hover:bg-[#0B0D10]/60 hover:text-[#EDE7DB]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Şiirlerim</span>
                </span>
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
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                  section === "amator"
                    ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                    : "border-transparent text-[#8E929B] hover:bg-[#0B0D10]/60 hover:text-[#EDE7DB]"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Inbox className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Yeni Kaybolanlar</span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] ${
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
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                  section === "usta"
                    ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                    : "border-transparent text-[#8E929B] hover:bg-[#0B0D10]/60 hover:text-[#EDE7DB]"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <BookMarked className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Usta Şair Seçkileri</span>
                </span>
                <span className="shrink-0 rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
                  {ustaSiirler.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={section === "ilham"}
                onClick={() => {
                  setSection("ilham");
                  setSearchQuery("");
                  setFeedback(null);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                  section === "ilham"
                    ? "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]"
                    : "border-transparent text-[#8E929B] hover:bg-[#0B0D10]/60 hover:text-[#EDE7DB]"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Flame className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">İlham Çağrıları</span>
                </span>
                <span className="shrink-0 rounded-full bg-[#0B0D10] px-2 py-0.5 text-[10px]">
                  {ilhamlar.length}
                </span>
              </button>
            </div>
          </div>

          {/* Search & Status Filters (contextual for poem sections) */}
          {(section === "benim" || section === "amator") && (
            <div className="space-y-4 rounded-2xl border border-[#1F242D] bg-[#13161C]/90 p-4">
              <div>
                <label
                  htmlFor="admin-search"
                  className="mb-2 block font-mono text-[10px] tracking-[0.2em] text-[#8E929B] uppercase"
                >
                  Arama
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E929B]"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      section === "benim"
                        ? "Başlık veya dize ara..."
                        : "Şair veya başlık ara..."
                    }
                    className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] py-2 pl-9 pr-3 font-mono text-xs text-[#EDE7DB] placeholder:text-[#8E929B]/55 focus:border-[#D4A359]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-[10px] tracking-[0.2em] text-[#8E929B] uppercase">
                  Durum Filtresi
                </p>
                {section === "benim" ? (
                  <div className="space-y-1">
                    {(
                      [
                        { id: "tumu", label: "Tümü", count: benimSiirler.length },
                        {
                          id: "yayinda",
                          label: "Yayında",
                          count: benimSiirler.filter(
                            (s) => s.durum === "yayinda"
                          ).length,
                        },
                        {
                          id: "taslak",
                          label: "Taslak",
                          count: benimSiirler.filter(
                            (s) => s.durum === "taslak"
                          ).length,
                        },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setBenimFilter(item.id)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                          benimFilter === item.id
                            ? "bg-[#1F242D] text-[#EDE7DB]"
                            : "text-[#8E929B] hover:bg-[#0B0D10]/60 hover:text-[#EDE7DB]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-[11px] opacity-75">
                          {item.count}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-1">
                    {(
                      [
                        {
                          id: "onay_bekliyor",
                          label: "Onay Bekleyen",
                          count: pendingAmatorCount,
                        },
                        {
                          id: "yayinda",
                          label: "Yayında",
                          count: amatorSiirler.filter(
                            (s) => s.durum === "yayinda"
                          ).length,
                        },
                        {
                          id: "taslak",
                          label: "Reddedilen",
                          count: amatorSiirler.filter(
                            (s) => s.durum === "taslak"
                          ).length,
                        },
                        {
                          id: "tumu",
                          label: "Tümü",
                          count: amatorSiirler.length,
                        },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAmatorFilter(item.id)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                          amatorFilter === item.id
                            ? "bg-[#1F242D] text-[#EDE7DB]"
                            : "text-[#8E929B] hover:bg-[#0B0D10]/60 hover:text-[#EDE7DB]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-[11px] opacity-75">
                          {item.count}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* ======================================================= */}
        {/* SAĞ SÜTUN: ANA İÇERİK (lg:col-span-9, 2 Sütunlu Grid)   */}
        {/* ======================================================= */}
        <section className="min-w-0 lg:col-span-9">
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

          {/* ===================================================== */}
          {/* SECTION 1: ŞİİRLERİM (2-Column Grid)                  */}
          {/* ===================================================== */}
          {section === "benim" && (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#1F242D] pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                    02.17 Defteri
                  </p>
                  <h2 className="mt-1 text-2xl font-medium text-[#EDE7DB]">
                    Şiirlerim ({visibleBenim.length})
                  </h2>
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="cursor-pointer font-mono text-xs text-[#D4A359] hover:text-[#EDE7DB]"
                  >
                    Aramayı temizle
                  </button>
                )}
              </div>

              {visibleBenim.length === 0 ? (
                <div className="rounded-xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
                  <p className="text-base italic text-[#8E929B]">
                    Bu filtrede şiir bulunamadı.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {visibleBenim.map((siir) => {
                    const isBusy = busyId === siir.id;
                    const isConfirming = confirmDeleteId === siir.id;
                    const preview = getVersePreview(siir.icerik, 2);

                    return (
                      <article
                        key={siir.id}
                        className="flex flex-col justify-between rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/40 bg-[#13161C]/90 p-5 transition-all duration-200 hover:border-[#D4A359]/50 hover:border-l-[#D4A359] hover:shadow-[0_0_24px_rgba(212,163,89,0.07)]"
                      >
                        <div>
                          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-wider uppercase ${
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
                                {siir.durum === "yayinda"
                                  ? "Yayında"
                                  : "Taslak"}
                              </span>
                              {siir.one_cikan && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/35 bg-[#0B0D10] px-2 py-0.5 font-mono text-[10px] text-[#D4A359]">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  Öne Çıkan
                                </span>
                              )}
                            </div>

                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8E929B]">
                              <Eye className="h-3 w-3" />
                              {siir.okunma_sayisi ?? 0}
                            </span>
                          </div>

                          <h3 className="truncate text-lg font-medium text-[#EDE7DB]">
                            {siir.baslik}
                          </h3>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-[#8E929B]">
                            {formatStamp(
                              siir.yazim_saati,
                              siir.created_at,
                              siir.mekan
                            )}
                          </p>

                          <p className="mt-3 line-clamp-2 whitespace-pre-line text-xs italic leading-relaxed text-[#EDE7DB]/65">
                            {preview.text}
                          </p>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-[#1F242D] pt-3.5">
                          <Link
                            href={`/yonetim/siir/${siir.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4A359]/45 bg-[#D4A359]/10 px-3 py-1.5 font-mono text-[11px] text-[#D4A359] transition-colors hover:border-[#D4A359] hover:bg-[#D4A359]/20"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Düzenle</span>
                          </Link>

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
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 font-mono text-[11px] text-[#8E929B] transition-colors hover:border-[#8E929B]/50 hover:text-[#EDE7DB] disabled:opacity-50"
                          >
                            <Send className="h-3 w-3" />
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
                            title={
                              siir.one_cikan
                                ? "Öne çıkanlardan kaldır"
                                : "Öne çıkar"
                            }
                            className={`inline-flex cursor-pointer items-center rounded-lg border px-2 py-1.5 font-mono text-[11px] disabled:opacity-50 ${
                              siir.one_cikan
                                ? "border-[#D4A359]/50 bg-[#D4A359]/10 text-[#D4A359]"
                                : "border-[#1F242D] bg-[#0B0D10] text-[#8E929B] hover:text-[#EDE7DB]"
                            }`}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                          </button>

                          <Link
                            href={`/siir/${siir.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Şiiri yeni sekmede aç"
                            className="inline-flex items-center rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2 py-1.5 text-[#8E929B] hover:text-[#EDE7DB]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>

                          <div className="ml-auto">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/70 bg-red-950/40 px-2 py-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeletePoem(siir)}
                                  className="cursor-pointer font-mono text-[10px] font-medium text-red-300"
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
                                onClick={() => setConfirmDeleteId(siir.id)}
                                title="Şiiri sil"
                                className="inline-flex cursor-pointer items-center rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2 py-1.5 text-[#8E929B] hover:border-red-900/70 hover:text-red-400"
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

          {/* ===================================================== */}
          {/* SECTION 2: DİZELERDE YENİ KAYBOLANLAR (2-Column Grid) */}
          {/* ===================================================== */}
          {section === "amator" && (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#1F242D] pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                    Onay Kuyruğu
                  </p>
                  <h2 className="mt-1 text-2xl font-medium text-[#EDE7DB]">
                    Dizelerde Yeni Kaybolanlar ({visibleAmator.length})
                  </h2>
                </div>
              </div>

              {visibleAmator.length === 0 ? (
                <div className="rounded-xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-16 text-center">
                  <p className="text-base italic text-[#8E929B]">
                    {amatorFilter === "onay_bekliyor"
                      ? "Şu anda onay bekleyen şiir bulunmuyor."
                      : "Bu filtrede şiir bulunmuyor."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {visibleAmator.map((siir) => {
                    const isBusy = busyId === siir.id;
                    const isConfirming = confirmDeleteId === siir.id;

                    return (
                      <article
                        key={siir.id}
                        className="flex flex-col justify-between rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/45 bg-[#13161C]/90 p-5 transition-all hover:border-[#D4A359]/55"
                      >
                        <div>
                          <div className="mb-2.5 flex flex-wrap items-center gap-2">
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
                                Reddedildi
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1 rounded-full border border-[#1F242D] bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[10px] text-[#EDE7DB]">
                              <User className="h-3 w-3 text-[#D4A359]" />
                              {siir.yazar_adi || "Anonim Şair"}
                            </span>
                          </div>

                          <h3 className="text-lg font-medium text-[#EDE7DB]">
                            {siir.baslik}
                          </h3>
                          <p className="mt-0.5 font-mono text-[11px] text-[#8E929B]">
                            {formatStamp(
                              siir.yazim_saati,
                              siir.created_at,
                              siir.mekan
                            )}
                          </p>

                          <div className="mt-3 max-h-48 overflow-y-auto rounded-lg border border-[#1F242D] bg-[#0B0D10]/70 px-4 py-3">
                            <p className="whitespace-pre-line text-xs leading-relaxed text-[#EDE7DB]/90">
                              {siir.icerik}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#1F242D] pt-3.5">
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
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#D4A359] px-3 py-1.5 font-mono text-[11px] font-medium text-[#0B0D10] hover:bg-[#dfb16b] disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Check className="h-3 w-3" />
                              )}
                              <span>Onayla</span>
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
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-900/60 bg-red-950/30 px-2.5 py-1.5 font-mono text-[11px] text-red-300 hover:border-red-700 disabled:opacity-50"
                            >
                              <XCircle className="h-3 w-3" />
                              <span>
                                {siir.durum === "yayinda"
                                  ? "Kaldır"
                                  : "Reddet"}
                              </span>
                            </button>
                          )}

                          <Link
                            href={`/yonetim/siir/${siir.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 font-mono text-[11px] text-[#EDE7DB] hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Düzenle</span>
                          </Link>

                          <div className="ml-auto">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/70 bg-red-950/40 px-2 py-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeletePoem(siir)}
                                  className="cursor-pointer font-mono text-[10px] font-medium text-red-300"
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
                                onClick={() => setConfirmDeleteId(siir.id)}
                                title="Kalıcı olarak sil"
                                className="inline-flex cursor-pointer items-center rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2 py-1.5 text-[#8E929B] hover:border-red-900/70 hover:text-red-400"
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

          {/* ===================================================== */}
          {/* SECTION 3: USTA ŞAİRLERDEN SEÇKİLER                   */}
          {/* ===================================================== */}
          {section === "usta" && (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                    Edebiyat Hafızası
                  </p>
                  <h2 className="mt-1 text-2xl font-medium text-[#EDE7DB]">
                    Usta Şairlerden Seçkiler ({ustaSiirler.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={openNewUstaEditor}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Yeni Alıntı Ekle</span>
                </button>
              </div>

              {ustaEditorOpen && (
                <section className="mb-7 rounded-2xl border border-[#D4A359]/35 bg-[#13161C]/95 p-6">
                  <div className="mb-5 flex items-center justify-between border-b border-[#1F242D] pb-3">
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

                  <form onSubmit={handleSaveUsta} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="sair_adi"
                          className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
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
                          className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="siir_basligi"
                          className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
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
                          className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="sira_no"
                          className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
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
                          className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2 font-mono text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="usta_dizeler"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                      >
                        Alıntı Dizeler *
                      </label>
                      <textarea
                        id="usta_dizeler"
                        rows={4}
                        required
                        value={ustaForm.dizeler}
                        onChange={(e) =>
                          setUstaForm((prev) => ({
                            ...prev,
                            dizeler: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2.5 font-serif text-sm italic leading-relaxed text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="not_bilgisi"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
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
                        className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2.5 pt-2">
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
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b] disabled:opacity-60"
                      >
                        {saving && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        <span>
                          {editingUstaId ? "Güncelle" : "Seçkiye Ekle"}
                        </span>
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {ustaSiirler.length === 0 ? (
                <div className="rounded-xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-14 text-center">
                  <p className="text-base italic text-[#8E929B]">
                    Henüz usta şairlerden seçki eklenmemiş.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {ustaSiirler.map((usta) => {
                    const isBusy = busyId === usta.id;
                    const isConfirming = confirmDeleteId === usta.id;

                    return (
                      <article
                        key={usta.id}
                        className="flex flex-col justify-between rounded-xl border border-[#1F242D] border-l-2 border-l-[#D4A359]/40 bg-[#13161C]/90 p-5 transition-all hover:border-[#D4A359]/50"
                      >
                        <div>
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-[#D4A359]">
                              #{usta.sira_no ?? "—"} &middot;{" "}
                              {usta.siir_basligi}
                            </span>
                            <div className="flex items-center gap-1.5">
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
          {/* ===================================================== */}
          {/* SECTION 4: HAFTALIK İLHAM ÇAĞRILARI                   */}
          {/* ===================================================== */}
          {section === "ilham" && (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F242D] pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-[#D4A359] uppercase">
                    02.17 Atölye
                  </p>
                  <h2 className="mt-1 text-2xl font-medium text-[#EDE7DB]">
                    Haftalık İlham Çağrıları ({ilhamlar.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={openNewIlhamEditor}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Yeni İlham Çağrısı</span>
                </button>
              </div>

              {ilhamEditorOpen && (
                <section className="mb-7 rounded-2xl border border-[#D4A359]/35 bg-[#13161C]/95 p-6">
                  <div className="mb-5 flex items-center justify-between border-b border-[#1F242D] pb-3">
                    <h3 className="text-lg font-medium text-[#EDE7DB]">
                      {editingIlhamId
                        ? "İlham Çağrısını Düzenle"
                        : "Yeni Haftalık İlham Çağrısı"}
                    </h3>
                    <button
                      type="button"
                      onClick={closeIlhamEditor}
                      className="cursor-pointer rounded-lg border border-[#1F242D] p-1.5 text-[#8E929B] hover:text-[#EDE7DB]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveIlham} className="space-y-4">
                    <div>
                      <label
                        htmlFor="ilham_baslik"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                      >
                        Hafta / Çağrı Başlığı *
                      </label>
                      <input
                        id="ilham_baslik"
                        type="text"
                        required
                        value={ilhamForm.baslik}
                        onChange={(e) =>
                          setIlhamForm((prev) => ({
                            ...prev,
                            baslik: e.target.value,
                          }))
                        }
                        placeholder="Örn. 2. Hafta • Yağmurlu Pencere"
                        className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ilham_dizesi"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                      >
                        İlham Dizesi (Başlangıç Dizeleri) *
                      </label>
                      <textarea
                        id="ilham_dizesi"
                        rows={3}
                        required
                        value={ilhamForm.ilham_dizesi}
                        onChange={(e) =>
                          setIlhamForm((prev) => ({
                            ...prev,
                            ilham_dizesi: e.target.value,
                          }))
                        }
                        placeholder="Şairlere ilham verecek açılış dizeleri..."
                        className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2.5 font-serif text-base italic leading-relaxed text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ilham_aciklama"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#8E929B] uppercase"
                      >
                        Atölye Açıklaması (İsteğe Bağlı)
                      </label>
                      <textarea
                        id="ilham_aciklama"
                        rows={2}
                        value={ilhamForm.aciklama}
                        onChange={(e) =>
                          setIlhamForm((prev) => ({
                            ...prev,
                            aciklama: e.target.value,
                          }))
                        }
                        placeholder="Bu haftaki çağrı için kısa yönlendirme..."
                        className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2 text-sm text-[#EDE7DB] focus:border-[#D4A359]/70 focus:outline-none"
                      />
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                      <input
                        type="checkbox"
                        checked={ilhamForm.aktif}
                        onChange={(e) =>
                          setIlhamForm((prev) => ({
                            ...prev,
                            aktif: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#D4A359]"
                      />
                      <span className="font-mono text-xs text-[#EDE7DB]">
                        Bu çağrıyı aktif haftalık çağrı yap (diğerleri pasif olur)
                      </span>
                    </label>

                    <div className="flex justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={closeIlhamEditor}
                        className="cursor-pointer rounded-lg border border-[#1F242D] px-4 py-2 font-mono text-xs text-[#8E929B] hover:text-[#EDE7DB]"
                      >
                        Vazgeç
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b] disabled:opacity-60"
                      >
                        {saving && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        <span>
                          {editingIlhamId ? "Güncelle" : "Çağrıyı Oluştur"}
                        </span>
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {ilhamlar.length === 0 ? (
                <div className="rounded-xl border border-[#1F242D] bg-[#13161C]/90 px-8 py-14 text-center">
                  <p className="text-base italic text-[#8E929B]">
                    Henüz haftalık ilham çağrısı oluşturulmamış.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {ilhamlar.map((ilham) => {
                    const isBusy = busyId === ilham.id;
                    const isConfirming = confirmDeleteId === ilham.id;
                    const participantCount = siirler.filter(
                      (s) => s.ilham_id === ilham.id
                    ).length;

                    return (
                      <article
                        key={ilham.id}
                        className={`flex flex-col justify-between rounded-xl border bg-[#13161C]/90 p-5 ${
                          ilham.aktif
                            ? "border-[#D4A359]/55 border-l-2 border-l-[#D4A359]"
                            : "border-[#1F242D] border-l-2 border-l-[#1F242D]"
                        }`}
                      >
                        <div>
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                                ilham.aktif
                                  ? "border-[#D4A359]/50 bg-[#D4A359]/15 text-[#D4A359]"
                                  : "border-[#1F242D] bg-[#0B0D10] text-[#8E929B]"
                              }`}
                            >
                              <Flame className="h-3 w-3" />
                              {ilham.aktif ? "Aktif Çağrı" : "Arşiv"}
                            </span>
                            <span className="font-mono text-[10px] text-[#8E929B]">
                              {formatTurkishDate(ilham.created_at)} &middot;{" "}
                              {participantCount} şiir
                            </span>
                          </div>

                          <h3 className="text-lg font-medium text-[#EDE7DB]">
                            {ilham.baslik}
                          </h3>
                          <p className="mt-3 whitespace-pre-line border-l-2 border-[#D4A359]/40 pl-3.5 text-sm italic leading-relaxed text-[#EDE7DB]/90">
                            “{ilham.ilham_dizesi}”
                          </p>
                          {ilham.aciklama && (
                            <p className="mt-3 text-xs leading-relaxed text-[#8E929B]">
                              {ilham.aciklama}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#1F242D] pt-3.5">
                          {!ilham.aktif && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleSetActiveIlham(ilham)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4A359]/50 bg-[#D4A359]/12 px-3 py-1.5 font-mono text-[11px] text-[#D4A359] hover:bg-[#D4A359]/20 disabled:opacity-50"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>Aktif Yap</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditIlhamEditor(ilham)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-2.5 py-1.5 font-mono text-[11px] text-[#EDE7DB] hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Düzenle</span>
                          </button>

                          <div className="ml-auto">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1.5 rounded border border-red-900/70 bg-red-950/40 px-2 py-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteIlham(ilham)}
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
                                onClick={() => setConfirmDeleteId(ilham.id)}
                                className="cursor-pointer rounded border border-[#1F242D] bg-[#0B0D10] p-1.5 text-[#8E929B] hover:border-red-900/70 hover:text-red-400"
                                title="Sil"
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
        </section>
      </div>
    </div>
  );
}
