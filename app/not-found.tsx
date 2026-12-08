import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-6 py-28 text-center">
      <p className="font-mono text-xs tracking-[0.26em] text-[#D4A359] uppercase">
        02.17 &middot; Kayıp Sayfa
      </p>
      <h1 className="mt-4 text-3xl font-medium text-[#EDE7DB]">
        Bu sayfa defterde bulunamadı.
      </h1>
      <p className="mt-3 text-base italic text-[#8E929B]">
        Aradığınız şiir silinmiş, taşınmış ya da henüz kâğıda dökülmemiş
        olabilir.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-lg border border-[#D4A359]/50 bg-[#13161C] px-5 py-2.5 font-mono text-xs tracking-wider text-[#D4A359] transition-colors hover:border-[#D4A359] hover:text-[#EDE7DB]"
      >
        Deftere Dön
      </Link>
    </div>
  );
}
