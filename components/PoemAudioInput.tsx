"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  Loader2,
  Mic,
  RotateCcw,
  Square,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugifyTurkish } from "@/lib/utils";

interface PoemAudioInputProps {
  value: string | null;
  onChange: (url: string | null) => void;
  userId: string;
}

const ACCEPTED_AUDIO = ".mp3,.wav,.m4a,.ogg,audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/webm";
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getPreferredAudioMime(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return "";
}

export function PoemAudioInput({
  value,
  onChange,
  userId,
}: PoemAudioInputProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(
    null
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recordedPreviewUrl) {
        URL.revokeObjectURL(recordedPreviewUrl);
      }
    };
  }, [recordedPreviewUrl]);

  const uploadBlobToStorage = async (
    fileOrBlob: Blob,
    originalName: string,
    contentType: string
  ) => {
    if (fileOrBlob.size > MAX_AUDIO_BYTES) {
      setError("Ses dosyası en fazla 15 MB olabilir.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const extMatch = originalName.match(/\.([a-z0-9]+)$/i);
      const ext = extMatch
        ? extMatch[1].toLowerCase()
        : contentType.includes("ogg")
          ? "ogg"
          : contentType.includes("mp4") || contentType.includes("m4a")
            ? "m4a"
            : contentType.includes("wav")
              ? "wav"
              : contentType.includes("mpeg")
                ? "mp3"
                : "webm";

      const cleanBase = slugifyTurkish(
        originalName.replace(/\.[^.]+$/, "") || "ses-kaydi"
      );
      const filePath = `${userId}/${Date.now()}-${cleanBase || "siir"}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("siir-sesleri")
        .upload(filePath, fileOrBlob, {
          contentType: contentType || `audio/${ext}`,
          upsert: true,
        });

      if (uploadError) {
        setError(`Ses dosyası yüklenemedi: ${uploadError.message}`);
        setUploading(false);
        return;
      }

      const { data } = supabase.storage
        .from("siir-sesleri")
        .getPublicUrl(filePath);

      if (recordedPreviewUrl) {
        URL.revokeObjectURL(recordedPreviewUrl);
        setRecordedPreviewUrl(null);
      }
      setRecordedBlob(null);
      onChange(data.publicUrl);
    } catch {
      setError("Ses yüklenirken beklenmeyen bir hata oluştu.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await uploadBlobToStorage(file, file.name, file.type);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startRecording = async () => {
    setError(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Tarayıcınız mikrofon kaydını desteklemiyor. Dosya yüklemeyi kullanabilirsiniz.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = getPreferredAudioMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: finalMime });
        if (recordedPreviewUrl) {
          URL.revokeObjectURL(recordedPreviewUrl);
        }
        const preview = URL.createObjectURL(blob);
        setRecordedBlob(blob);
        setRecordedPreviewUrl(preview);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setElapsed(0);
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } catch {
      setError(
        "Mikrofon izni alınamadı. Tarayıcı ayarlarından mikrofon erişimine izin verin."
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const discardRecorded = () => {
    if (recordedPreviewUrl) {
      URL.revokeObjectURL(recordedPreviewUrl);
      setRecordedPreviewUrl(null);
    }
    setRecordedBlob(null);
    setElapsed(0);
  };

  return (
    <div className="rounded-xl border border-[#1F242D] bg-[#0B0D10]/85 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-[#D4A359]" />
          <span className="font-mono text-[11px] tracking-[0.16em] text-[#EDE7DB] uppercase">
            Ses Kaydı Ekle (İsteğe Bağlı)
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#8E929B]">
          .mp3, .wav, .m4a, .ogg &middot; maks. 15 MB
        </span>
      </div>

      {/* Existing saved audio */}
      {value && !recording && !recordedPreviewUrl && (
        <div className="mb-4 rounded-lg border border-[#D4A359]/35 bg-[#13161C] p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#D4A359]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Ses kaydı eklendi
            </span>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-[#8E929B] transition-colors hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Kaldır</span>
            </button>
          </div>
          <audio src={value} controls className="h-10 w-full" />
        </div>
      )}

      {/* Recorded local preview waiting for upload */}
      {recordedPreviewUrl && recordedBlob && !recording && (
        <div className="mb-4 rounded-lg border border-[#D4A359]/45 bg-[#13161C] p-4">
          <p className="mb-2.5 font-mono text-[11px] text-[#D4A359]">
            Mikrofon Kaydı Önizleme ({formatSeconds(elapsed)})
          </p>
          <audio src={recordedPreviewUrl} controls className="h-10 w-full" />
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={uploading}
              onClick={() =>
                uploadBlobToStorage(
                  recordedBlob,
                  "mikrofon-kaydi",
                  recordedBlob.type || "audio/webm"
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#D4A359] px-4 py-2 font-mono text-xs font-medium text-[#0B0D10] hover:bg-[#dfb16b] disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Yükleniyor..." : "Bu Kaydı Yükle"}</span>
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={discardRecorded}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1F242D] bg-[#0B0D10] px-3.5 py-2 font-mono text-xs text-[#8E929B] hover:text-[#EDE7DB]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Vazgeç / Yeniden Kaydet</span>
            </button>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_AUDIO}
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading || recording}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2 font-mono text-xs text-[#EDE7DB] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359] disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5 text-[#D4A359]" />
          )}
          <span>{uploading ? "Yükleniyor..." : "Ses Dosyası Seç"}</span>
        </button>

        {!recording ? (
          <button
            type="button"
            disabled={uploading}
            onClick={startRecording}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D4A359]/45 bg-[#D4A359]/10 px-4 py-2 font-mono text-xs text-[#D4A359] transition-colors hover:border-[#D4A359] hover:bg-[#D4A359]/20 disabled:opacity-50"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Mikrofonla Kaydet</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-red-700/70 bg-red-950/60 px-4 py-2 font-mono text-xs text-red-200 transition-colors hover:bg-red-900/60"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
            <Square className="h-3 w-3 fill-current" />
            <span>Kaydı Durdur ({formatSeconds(elapsed)})</span>
          </button>
        )}
      </div>

      {error && (
        <p className="mt-3 font-mono text-xs text-red-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
