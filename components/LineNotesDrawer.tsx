"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Loader2,
  Lock,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { WorkshopUser } from "@/components/PoemWorkshop";
import { createClient } from "@/lib/supabase/client";
import type { DizeNotTuru, DizeNotu } from "@/lib/types";
import { formatTurkishDate } from "@/lib/utils";

const NOTE_TYPES: {
  id: DizeNotTuru;
  badgeClass: string;
}[] = [
  {
    id: "Güçlü İmge",
    badgeClass: "border-[#D4A359]/45 bg-[#D4A359]/12 text-[#D4A359]",
  },
  {
    id: "Ritim & Ahenk",
    badgeClass: "border-sky-500/35 bg-sky-950/35 text-sky-300",
  },
  {
    id: "Geliştirme Önerisi",
    badgeClass: "border-[#8E929B]/40 bg-[#0B0D10] text-[#EDE7DB]/80",
  },
];

interface LineNotesDrawerProps {
  open: boolean;
  onClose: () => void;
  siirId: string;
  siirSlug: string;
  dizeNo: number | null;
  dizeText: string;
  notes: DizeNotu[];
  currentUser: WorkshopUser | null;
  onNoteAdded: (note: DizeNotu) => void;
  onNoteDeleted: (noteId: string) => void;
}

export function LineNotesDrawer({
  open,
  onClose,
  siirId,
  siirSlug,
  dizeNo,
  dizeText,
  notes,
  currentUser,
  onNoteAdded,
  onNoteDeleted,
}: LineNotesDrawerProps) {
  const [notTuru, setNotTuru] = useState<DizeNotTuru>("Güçlü İmge");
  const [yorum, setYorum] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || dizeNo === null) return null;

  const nextParam = encodeURIComponent(`/siir/${siirSlug}`);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentUser) return;

    const cleaned = yorum.trim();
    if (!cleaned) {
      setError("Lütfen dize için bir atölye notu yazın.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("dize_notlari")
      .insert({
        siir_id: siirId,
        dize_no: dizeNo,
        secili_dize: dizeText,
        kullanici_id: currentUser.id,
        yazar_gorunen_ad: currentUser.displayName,
        not_turu: notTuru,
        yorum: cleaned,
      })
      .select("*")
      .single();

    if (insertError) {
      setError(`Not kaydedilemedi: ${insertError.message}`);
    } else if (data) {
      onNoteAdded(data as DizeNotu);
      setYorum("");
    }

    setSubmitting(false);
  };

  const handleDelete = async (note: DizeNotu) => {
    setDeletingId(note.id);
    setError(null);
    const supabase = createClient();
    const { error: delError } = await supabase
      .from("dize_notlari")
      .delete()
      .eq("id", note.id);

    if (delError) {
      setError(`Not silinemedi: ${delError.message}`);
    } else {
      onNoteDeleted(note.id);
    }
    setDeletingId(null);
  };

  const getBadgeStyle = (type: string) =>
    NOTE_TYPES.find((t) => t.id === type)?.badgeClass ??
    "border-[#1F242D] bg-[#0B0D10] text-[#8E929B]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${dizeNo}. Dize Atölye Notları`}
      className="fixed inset-0 z-50 flex justify-end bg-[#0B0D10]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#1F242D] bg-[#13161C] shadow-[-24px_0_60px_-20px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#1F242D] px-6 py-5">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.22em] text-[#D4A359] uppercase">
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Dize #{dizeNo} &middot; Satır İçi Atölye
            </p>
            <blockquote className="mt-2 border-l-2 border-[#D4A359]/60 pl-3 font-serif text-sm italic leading-relaxed text-[#EDE7DB]">
              “{dizeText}”
            </blockquote>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Not çekmecesini kapat"
            className="shrink-0 cursor-pointer rounded-lg border border-[#1F242D] bg-[#0B0D10] p-1.5 text-[#8E929B] hover:text-[#EDE7DB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Notes List */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {notes.length === 0 ? (
            <div className="rounded-xl border border-[#1F242D] bg-[#0B0D10]/60 px-5 py-10 text-center">
              <Sparkles className="mx-auto h-5 w-5 text-[#D4A359]/65" />
              <p className="mt-3 text-sm italic text-[#8E929B]">
                Bu dizeye henüz not düşülmemiş. İlk okur gözlemini sen
                bırakabilirsin.
              </p>
            </div>
          ) : (
            notes.map((note) => {
              const canDelete = Boolean(
                currentUser &&
                  (currentUser.id === note.kullanici_id ||
                    currentUser.rol === "admin")
              );

              return (
                <article
                  key={note.id}
                  className="rounded-xl border border-[#1F242D] bg-[#0B0D10]/80 p-4"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${getBadgeStyle(
                        note.not_turu
                      )}`}
                    >
                      {note.not_turu}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[#8E929B]">
                        {formatTurkishDate(note.created_at)}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          disabled={deletingId === note.id}
                          onClick={() => handleDelete(note)}
                          title="Notu sil"
                          className="cursor-pointer text-[#8E929B] hover:text-red-400 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#EDE7DB]/90">
                    {note.yorum}
                  </p>

                  <p className="mt-2.5 font-mono text-[11px] text-[#D4A359]">
                    — {note.yazar_gorunen_ad}
                  </p>
                </article>
              );
            })
          )}
        </div>

        {/* Add Note Form / Auth Prompt */}
        <div className="border-t border-[#1F242D] bg-[#0B0D10]/70 px-6 py-5">
          {currentUser ? (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <p className="mb-2 font-mono text-[10px] tracking-[0.18em] text-[#8E929B] uppercase">
                  Not Türü
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {NOTE_TYPES.map((item) => {
                    const active = notTuru === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setNotTuru(item.id)}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                          active
                            ? item.badgeClass
                            : "border-[#1F242D] bg-[#13161C] text-[#8E929B] hover:text-[#EDE7DB]"
                        }`}
                      >
                        {item.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              <textarea
                rows={3}
                value={yorum}
                onChange={(e) => setYorum(e.target.value)}
                placeholder="Bu dizedeki imge, ritim veya duygu üzerine notunuz..."
                className="w-full rounded-lg border border-[#1F242D] bg-[#13161C] px-3.5 py-2.5 text-sm leading-relaxed text-[#EDE7DB] placeholder:italic placeholder:text-[#8E929B]/55 focus:border-[#D4A359]/70 focus:outline-none"
              />

              {error && (
                <p className="font-mono text-xs text-red-300" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase hover:bg-[#dfb16b] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Dizeye Not Bırak</span>
              </button>
            </form>
          ) : (
            <div className="text-center">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#EDE7DB]/85">
                <Lock className="h-3.5 w-3.5 text-[#D4A359]" />
                <span>Bu dizeye not eklemek için oturum açın.</span>
              </p>
              <div className="mt-3 flex justify-center gap-2.5">
                <Link
                  href={`/giris?next=${nextParam}`}
                  className="rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-[11px] font-medium text-[#0B0D10] uppercase"
                >
                  Giriş Yap
                </Link>
                <Link
                  href={`/kayit?next=${nextParam}`}
                  className="rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2 font-mono text-[11px] text-[#EDE7DB] uppercase"
                >
                  Kayıt Ol
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
