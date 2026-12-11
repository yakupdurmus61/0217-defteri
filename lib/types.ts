export type ProfilRol = "admin" | "sair";

export interface Profil {
  id: string;
  ad_soyad: string;
  mahlas: string;
  biyografi: string | null;
  rol: ProfilRol;
  created_at?: string;
}

export type SiirTur = "benim" | "amator";
export type SiirDurum = "taslak" | "onay_bekliyor" | "yayinda";

export interface Siir {
  id: string;
  baslik: string;
  slug: string;
  icerik: string;
  defter_notu: string | null;
  yazim_saati: string;
  mekan: string | null;
  etiketler: string[] | null;
  durum: SiirDurum;
  one_cikan: boolean;
  okunma_sayisi: number;
  created_at: string;
  updated_at: string;
  yazar_id: string | null;
  yazar_adi: string | null;
  tur: SiirTur;
  ilham_id?: string | null;
  ses_url?: string | null;
}

export interface UstaSiir {
  id: string;
  sair_adi: string;
  siir_basligi: string;
  dizeler: string;
  not_bilgisi: string | null;
  sira_no: number | null;
  created_at?: string;
}

export type KatkiTuru = "devam_ettir" | "elestiri_begeni";

export interface SiirKatki {
  id: string;
  siir_id: string;
  kullanici_id: string;
  yazar_gorunen_ad: string;
  katki_turu: KatkiTuru;
  devam_dizeleri: string | null;
  begeni_notu: string | null;
  eksik_notu: string | null;
  created_at: string;
}

export interface IlhamCagrisi {
  id: string;
  baslik: string;
  ilham_dizesi: string;
  aciklama: string | null;
  aktif: boolean;
  created_at: string;
}

export type DizeNotTuru =
  | "Güçlü İmge"
  | "Ritim & Ahenk"
  | "Geliştirme Önerisi";

export interface DizeNotu {
  id: string;
  siir_id: string;
  dize_no: number;
  secili_dize?: string | null;
  kullanici_id: string;
  yazar_gorunen_ad: string;
  not_turu: string;
  yorum: string;
  created_at: string;
}
