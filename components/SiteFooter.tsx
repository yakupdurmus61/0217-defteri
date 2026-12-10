import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      data-site-chrome="true"
      className="mt-20 border-t border-[#1F242D]/80 bg-[#0B0D10]"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row lg:px-10">
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#8E929B]">
          <span className="text-[#D4A359]">02.17</span> DEFTERİ &middot; ŞİİR
          ATÖLYESİ &amp; GECE YARISI DİZELERİ
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-[11px] tracking-[0.12em] text-[#8E929B]">
          <Link
            href="/benim-siirlerim"
            className="transition-colors hover:text-[#EDE7DB]"
          >
            Şiirlerim
          </Link>
          <span className="text-[#1F242D]" aria-hidden="true">
            /
          </span>
          <Link
            href="/amator-siirler"
            className="transition-colors hover:text-[#EDE7DB]"
          >
            Dizelerde Yeni Kaybolanlar
          </Link>
          <span className="text-[#1F242D]" aria-hidden="true">
            /
          </span>
          <Link
            href="/ilham"
            className="transition-colors hover:text-[#EDE7DB]"
          >
            İlham Çağrısı
          </Link>
          <span className="text-[#1F242D]" aria-hidden="true">
            /
          </span>
          <Link
            href="/manifesto"
            className="transition-colors hover:text-[#EDE7DB]"
          >
            Manifesto
          </Link>
          <span className="text-[#1F242D]" aria-hidden="true">
            /
          </span>
          <Link
            href="/siir-gonder"
            className="transition-colors hover:text-[#D4A359]"
          >
            Şiir Gönder
          </Link>
        </div>
      </div>
    </footer>
  );
}
