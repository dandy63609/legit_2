import type { Aspect, Stage, WorkValue } from "../../../supabase/functions/_shared/premiumScoring";
import type { BilingualText } from "@/types/legit";

/** Set to true once 3-5 practitioners have reviewed the questions, value profiles and hard sides. */
export const PREMIUM_REVIEWED: boolean = false;

/** Texts with {p} get the profession's name. */
export const fillProfession = (text: string, profession: string) => {
  // "Advokat litigasi" becomes "advokat litigasi", but "HKI ..." or "LBH ..." keep their capitals
  const inSentence = /^[A-Z][a-z]/.test(profession)
    ? profession[0].toLowerCase() + profession.slice(1)
    : profession;
  return text.replaceAll("{p}", inSentence);
};

export const VALUE_INFO: Record<WorkValue, { name: BilingualText; foundIn: BilingualText }> = {
  UANG: {
    name: { id: "Penghasilan", en: "Income" },
    foundIn: { id: "firma besar dan korporasi", en: "large firms and corporations" },
  },
  STAB: {
    name: { id: "Stabilitas & kepastian", en: "Stability & certainty" },
    foundIn: {
      id: "lembaga negara, ASN, atau in-house",
      en: "state institutions, the civil service or in-house teams",
    },
  },
  DAMP: {
    name: { id: "Dampak sosial", en: "Social impact" },
    foundIn: { id: "LBH, NGO, dan pelayanan publik", en: "legal aid, NGOs and public service" },
  },
  SEIMB: {
    name: { id: "Keseimbangan hidup", en: "Work-life balance" },
    foundIn: {
      id: "in-house, akademik, atau kantor dengan jam kerja teratur",
      en: "in-house teams, academia or offices with regular hours",
    },
  },
  PRES: {
    name: { id: "Prestise & tantangan", en: "Prestige & challenge" },
    foundIn: {
      id: "perkara besar, firma ternama, dan forum internasional",
      en: "major cases, well-known firms and international forums",
    },
  },
};

/** What the student reads for each pair, in the order of VALUE_PAIRS. */
export const VALUE_CHOICES: readonly (readonly [BilingualText, BilingualText])[] = [
  [
    { id: "Gaji awal tinggi, meski jam kerja panjang", en: "High starting pay, even with long hours" },
    { id: "Gaji tetap dengan jenjang karier yang pasti", en: "Steady pay with a certain career path" },
  ],
  [
    { id: "Pekerjaan membantu warga yang tidak mampu", en: "Work that helps people who can't afford help" },
    { id: "Pekerjaan dengan bonus dan penghasilan besar", en: "Work with bonuses and a large income" },
  ],
  [
    { id: "Pulang tepat waktu dan akhir pekan bebas", en: "Leaving on time and free weekends" },
    { id: "Menangani perkara besar yang diliput media", en: "Handling a major case covered by the media" },
  ],
  [
    { id: "Jaminan pensiun dan pekerjaan yang aman", en: "A pension and a secure job" },
    { id: "Pekerjaan bermakna meski kontraknya tidak pasti", en: "Meaningful work, even on an uncertain contract" },
  ],
  [
    { id: "Institusi paling bergengsi di bidangmu", en: "The most prestigious institution in your field" },
    { id: "Tempat yang membayar paling tinggi", en: "The place that pays the most" },
  ],
  [
    { id: "Waktu untuk keluarga dan kehidupan pribadi", en: "Time for family and private life" },
    { id: "Terlibat penuh dalam perjuangan isu publik", en: "Being fully involved in a public cause" },
  ],
  [
    { id: "Tugas yang jelas dan bisa diperkirakan", en: "Clear, predictable tasks" },
    { id: "Tugas menantang yang sering berubah", en: "Challenging tasks that often change" },
  ],
  [
    { id: "Penghasilan yang naik dengan cepat", en: "Income that rises quickly" },
    { id: "Beban kerja yang ringan dan fleksibel", en: "A light and flexible workload" },
  ],
  [
    { id: "Dikenal karena membela kelompok rentan", en: "Being known for defending vulnerable groups" },
    { id: "Dikenal sebagai ahli di bidang yang sulit", en: "Being known as an expert in a difficult field" },
  ],
  [
    { id: "Ritme kerja yang tenang", en: "A calm pace of work" },
    { id: "Kepastian kerja sampai pensiun", en: "Job security until retirement" },
  ],
];

/** Best first; the score is 2, 1 or 0. */
export const TRUTH_CHOICES: readonly { score: number; label: BilingualText }[] = [
  { score: 2, label: { id: "Tetap tertarik", en: "Still interested" } },
  { score: 1, label: { id: "Jadi ragu", en: "Now unsure" } },
  { score: 0, label: { id: "Tidak sanggup", en: "Can't do it" } },
];

export const TASK_SCALE: readonly [BilingualText, BilingualText] = [
  { id: "Tidak sama sekali", en: "Not at all" },
  { id: "Sangat ingin", en: "Very much" },
];
export const READINESS_SCALE: readonly [BilingualText, BilingualText] = [
  { id: "Sangat tidak sesuai", en: "Not true at all" },
  { id: "Sangat sesuai", en: "Very true" },
];

export const ASPECT_INFO: Record<
  Aspect,
  { name: BilingualText; statements: readonly BilingualText[]; advice: BilingualText }
> = {
  knowledge: {
    name: { id: "Pengetahuan profesi", en: "Knowledge of the profession" },
    statements: [
      {
        id: "Aku bisa menjelaskan tugas sehari-hari seorang {p}.",
        en: "I can explain what people in this profession do every day.",
      },
      {
        id: "Aku tahu jalur pendidikan, sertifikasi, dan seleksi untuk menjadi {p}.",
        en: "I know the education, certification and selection needed to enter this profession.",
      },
      {
        id: "Aku tahu mata kuliah apa yang paling penting untuk {p}.",
        en: "I know which courses matter most for this profession.",
      },
    ],
    advice: {
      id: "Cari tahu tugas harian dan jalur masuk {p}: ikut sesi alumni, baca profil lembaganya, atau tanya pusat karier.",
      en: "Find out about the daily work and the way into the profession ({p}): join an alumni session, read about its institutions or ask your career centre.",
    },
  },
  experience: {
    name: { id: "Pengalaman nyata", en: "Real experience" },
    statements: [
      {
        id: "Aku sudah ikut kegiatan yang berkaitan dengan {p} (lomba, organisasi, kepanitiaan).",
        en: "I have joined activities related to this profession (competitions, organizations, committees).",
      },
      {
        id: "Aku sudah melihat langsung pekerjaan {p} (magang, sidang terbuka, kunjungan).",
        en: "I have seen this work up close (internship, open hearing, visit).",
      },
      {
        id: "Aku sudah punya karya yang relevan (makalah, tugas, atau portofolio).",
        en: "I already have relevant work to show (a paper, an assignment or a portfolio).",
      },
    ],
    advice: {
      id: "Tambah pengalaman sebagai calon {p}: satu lomba, kepanitiaan, atau magang singkat sebelum semester 6.",
      en: "Get more experience for this profession ({p}): one competition, committee or short internship before semester 6.",
    },
  },
  confidence: {
    name: { id: "Keyakinan & jejaring", en: "Confidence & network" },
    statements: [
      {
        id: "Aku yakin bisa menguasai keterampilan utama seorang {p}.",
        en: "I'm confident I can master the main skills of this profession.",
      },
      {
        id: "Aku kenal setidaknya satu orang yang bekerja sebagai {p}.",
        en: "I know at least one person who works in this profession.",
      },
      {
        id: "Aku punya rencana konkret untuk dua semester ke depan.",
        en: "I have a concrete plan for the next two semesters.",
      },
    ],
    advice: {
      id: "Wawancarai 1–2 praktisi {p} dan susun rencana dua semester berdasarkan saran mereka.",
      en: "Interview 1–2 people who work in this profession ({p}) and make a two-semester plan from their advice.",
    },
  },
};

export const STAGE_INFO: Record<Stage, { name: BilingualText; message: BilingualText }> = {
  seed: {
    name: { id: "Benih", en: "Seed" },
    message: {
      id: "Minatmu masih berupa benih. Wajar di semester awal, tapi perlu segera disiram dengan informasi dan pengalaman.",
      en: "Your interest is still a seed. That's normal early on, but it needs information and experience soon.",
    },
  },
  sprout: {
    name: { id: "Tunas", en: "Sprout" },
    message: {
      id: "Akarmu mulai tumbuh. Kamu sudah punya gambaran, tapi pengalaman nyata masih perlu ditambah.",
      en: "Your roots are starting to grow. You have a picture of the work, but need more real experience.",
    },
  },
  sapling: {
    name: { id: "Pohon muda", en: "Young tree" },
    message: {
      id: "Akarmu cukup kuat. Saatnya memperdalam satu cabang dan membangun jejaring.",
      en: "Your roots are fairly strong. Time to go deeper into one specialization and build a network.",
    },
  },
  fruiting: {
    name: { id: "Siap berbuah", en: "Ready to bear fruit" },
    message: {
      id: "Akarmu kuat. Kamu siap mengambil langkah serius seperti magang atau persiapan seleksi.",
      en: "Your roots are strong. You're ready for serious steps such as an internship or preparing for selection.",
    },
  },
};
