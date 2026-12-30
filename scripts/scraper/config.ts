/** What the daily scraper looks for. Edit these lists freely; each day uses the next few entries. */

export const SEARCHES_PER_DAY = 18; // Tavily: 1 credit each, 1,000 free a month
export const RESULTS_PER_SEARCH = 10;
export const PAGES_PER_DAY = 150;

export const HASHTAGS_PER_DAY = 5;
export const POSTS_PER_HASHTAG = 10; // Apify: about $2.60 per 1,000 posts, $5 free a month
export const APIFY_DAILY_LIMIT_USD = 0.16;

export const ITEMS_PER_AI_CALL = 5;
export const AI_CALLS_PER_DAY = 40;
export const AI_CALL_SPACING_MS = 5_000; // Stays under 15 requests a minute
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

/** {year} becomes the current year, or next year from October on. */
export const SEARCHES = [
  // General
  "lomba hukum mahasiswa {year} pendaftaran",
  "kompetisi hukum nasional {year} pendaftaran dibuka",
  "webinar hukum {year} pendaftaran",
  "seminar nasional hukum {year} fakultas hukum pendaftaran",
  "sertifikasi hukum mahasiswa {year}",
  "pelatihan hukum mahasiswa {year} pendaftaran",
  // Litigation, prosecution, judiciary, investigation, legal aid
  "lomba peradilan semu {year} moot court pendaftaran",
  "lomba debat hukum nasional {year}",
  "PKPA {year} pendaftaran pendidikan khusus profesi advokat",
  "lomba surat dakwaan nasional {year}",
  "pelatihan paralegal bantuan hukum {year} pendaftaran",
  "kalabahu LBH {year} pendaftaran",
  "seminar tindak pidana korupsi mahasiswa hukum {year}",
  "pelatihan forensik digital hukum siber {year} pendaftaran",
  "lomba karya tulis ilmiah peradilan Mahkamah Agung {year}",
  "kompetisi peradilan semu konstitusi Mahkamah Konstitusi {year}",
  // Corporate, in-house, insolvency, IP and technology, tax, banking
  "pelatihan contract drafting {year} pendaftaran",
  "legal due diligence pelatihan {year} pendaftaran",
  "kompetisi hukum bisnis mahasiswa {year}",
  "pendidikan kurator dan pengurus kepailitan {year} pendaftaran",
  "pelatihan konsultan kekayaan intelektual HKI {year}",
  "seminar hukum teknologi pelindungan data pribadi {year} pendaftaran",
  "brevet pajak mahasiswa {year} pendaftaran",
  "lomba hukum pajak mahasiswa {year}",
  "sertifikasi compliance perbankan APU PPT {year} pendaftaran",
  "sekolah pasar modal hukum mahasiswa {year}",
  // Notary, regulation, academia, international, mediation
  "seminar kenotariatan PPAT {year} pendaftaran",
  "lomba legal drafting nasional {year}",
  "lomba legislative drafting perancangan undang-undang {year}",
  "call for paper hukum {year} batas pengiriman",
  "lomba esai hukum mahasiswa {year}",
  "konferensi hukum internasional {year} call for papers Indonesia",
  "Jessup moot court Indonesia {year} registration",
  "model united nations Indonesia {year} pendaftaran",
  "pelatihan mediator bersertifikat Mahkamah Agung {year}",
  "beasiswa mahasiswa hukum {year} pendaftaran",
];

/** Social media is left out here on purpose: Instagram has its own switch. */
export const EXCLUDED_DOMAINS = [
  "instagram.com", "facebook.com", "tiktok.com", "x.com", "twitter.com", "threads.net",
  "youtube.com", "linkedin.com", "pinterest.com", "scribd.com", "wikipedia.org",
];

export const HASHTAGS = [
  "lombahukum", "infolombahukum", "webinarhukum", "seminarhukum", "mootcourtindonesia",
  "debathukum", "legaldrafting", "pkpa", "sertifikasihukum", "lombamahasiswahukum",
  "callforpaperhukum", "alsaindonesia", "lktihukum", "beasiswahukum", "pelatihanhukum",
];
