import { PRO_OPEN } from "@/lib/pro";
import type { BilingualText } from "@/types/legit";

/** What Premium contains. Everything here must work before PRO_OPEN is turned on. */
export const PREMIUM_FEATURES: readonly BilingualText[] = [
  {
    id: "Tes 57 pertanyaan: dari tiga profesi ke satu, lengkap dengan spesialisasinya",
    en: "A 57-question test: from three professions to one, with its specialization",
  },
  {
    id: "Peta jalan karier untuk profesi itu, diperiksa praktisi hukum",
    en: "A career roadmap for that profession, checked by legal practitioners",
  },
  {
    id: "Pembuat CV untuk mahasiswa hukum, mudah dibaca ATS",
    en: "A CV builder for law students, easy for ATS software to read",
  },
  {
    id: "Semua lomba, sertifikasi, dan seminar, diurutkan untuk profesimu",
    en: "Every competition, certification and seminar, ordered for your profession",
  },
];

/** The opportunity directory is open to everyone until Premium is on sale. */
export const FREE_FEATURES: BilingualText = PRO_OPEN
  ? {
      id: "45 skenario, laporan 12 dimensi, peta 16 profesi, daftar target, dan 3 contoh peluang.",
      en: "45 scenarios, the 12-dimension report, the 16-profession map, your goal list, and 3 example opportunities.",
    }
  : {
      id: "45 skenario, laporan 12 dimensi, peta 16 profesi, dan daftar target. Direktori peluang juga terbuka untuk semua sampai Premium dibuka.",
      en: "45 scenarios, the 12-dimension report, the 16-profession map, and your goal list. The opportunity directory is also open to everyone until Premium opens.",
    };
