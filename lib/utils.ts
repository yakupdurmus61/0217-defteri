const TURKISH_CHAR_MAP: Record<string, string> = {
  ş: "s",
  Ş: "s",
  ğ: "g",
  Ğ: "g",
  ü: "u",
  Ü: "u",
  ö: "o",
  Ö: "o",
  ç: "c",
  Ç: "c",
  ı: "i",
  İ: "i",
  I: "i",
  â: "a",
  Â: "a",
  î: "i",
  Î: "i",
  û: "u",
  Û: "u",
};

export function slugifyTurkish(text: string): string {
  return text
    .replace(/[şŞğĞüÜöÖçÇıİIâÂîÎûÛ]/g, (char) => TURKISH_CHAR_MAP[char] ?? char)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function formatTurkishDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatStamp(
  yazimSaati: string | null | undefined,
  createdAt: string,
  mekan: string | null | undefined
): string {
  const parts: string[] = [yazimSaati?.trim() || "02.17"];
  const formattedDate = formatTurkishDate(createdAt);
  if (formattedDate) {
    parts.push(formattedDate);
  }
  if (mekan?.trim()) {
    parts.push(mekan.trim());
  }
  return parts.join(" • ");
}

export function getVersePreview(
  icerik: string,
  maxLines = 4
): { text: string; truncated: boolean } {
  const normalized = icerik.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return { text: "", truncated: false };
  }
  const lines = normalized.split("\n");
  if (lines.length <= maxLines) {
    return { text: normalized, truncated: false };
  }

  const slice = lines.slice(0, maxLines);
  while (slice.length > 1 && slice[slice.length - 1].trim() === "") {
    slice.pop();
  }

  return {
    text: slice.join("\n"),
    truncated: true,
  };
}

export function getClosingLines(icerik: string, maxLines = 3): string {
  const lines = icerik
    .replace(/\r\n/g, "\n")
    .trim()
    .split("\n")
    .filter((line) => line.trim().length > 0);

  if (lines.length <= maxLines) {
    return lines.join("\n");
  }

  return lines.slice(-maxLines).join("\n");
}

export function normalizeTurkish(text: string): string {
  return text.toLocaleLowerCase("tr-TR").trim();
}

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(",")) {
    const cleaned = part.trim().replace(/^#+/, "");
    if (!cleaned) continue;
    const key = normalizeTurkish(cleaned);
    if (!seen.has(key)) {
      seen.add(key);
      tags.push(cleaned);
    }
  }

  return tags;
}

export function sanitizeNextPath(nextPath: string | null | undefined): string | null {
  if (!nextPath) return null;
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return null;
  }
  return nextPath;
}

export function getIstanbulDayInfo(now: Date = new Date()): {
  dayIndex: number;
  formattedDate: string;
} {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === "year")?.value ?? 1970);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? 1);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? 1);

  const istanbulMidnightUtc = Date.UTC(year, month - 1, day);
  const dayIndex = Math.floor(istanbulMidnightUtc / 86_400_000);

  const formattedDate = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  return { dayIndex, formattedDate };
}
