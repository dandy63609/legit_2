import type {
  BilingualList,
  BilingualText,
  ChoiceLetter,
  DimensionCode,
  TreeId,
} from "@/types/legit";

/**
 * Landing-page copy from the Stitch designs "Title Var 1" (desktop) and
 * "Statue Var 1B-6" (mobile). Kept apart from the assessment data so editing
 * marketing copy can never affect scoring.
 */

export interface LandingPreviewOption {
  letter: ChoiceLetter;
  text: BilingualText;
  /** Used only to score the preview. Never show these to students (RULE-6). */
  dims: readonly DimensionCode[];
}

export interface LandingPreviewEvent {
  prompt: BilingualText;
  options: readonly LandingPreviewOption[];
}

export const LANDING_PREVIEW_EVENTS: readonly LandingPreviewEvent[] = [
  {
    prompt: {
      id: "Kak Raka mengajakmu bergabung ke tim riset debat hukum tata negara minggu ini. Peran apa yang paling kamu nikmati?",
      en: "Raka, a senior, invites you to join this week's constitutional law debate team. Which role would you enjoy most?",
    },
    options: [
      {
        letter: "A",
        text: {
          id: "Membaca putusan pengadilan yang terkait, lalu merangkum alasan hakimnya untuk tim.",
          en: "Read related court rulings, then summarise the judges' reasoning for the team.",
        },
        dims: ["ANL", "DOK"],
      },
      {
        letter: "B",
        text: {
          id: "Menyampaikan argumen di depan juri dan menjawab pertanyaan mereka.",
          en: "Present the argument to the judges and answer their questions.",
        },
        dims: ["ADV", "KON"],
      },
      {
        letter: "C",
        text: {
          id: "Memeriksa tiap pasal: istilahnya konsisten atau tidak, dan apa dampaknya ke bisnis.",
          en: "Check every clause: are the terms consistent, and how do they affect business?",
        },
        dims: ["BIS", "DOK"],
      },
      {
        letter: "D",
        text: {
          id: "Mencari tahu siapa warga yang dirugikan aturan itu, lalu membawa cerita mereka ke debat.",
          en: "Find out who is hurt by the rule, then bring their stories into the debate.",
        },
        dims: ["SOS", "ADV"],
      },
    ],
  },
  {
    prompt: {
      id: "Dosen pembimbing meminta bantuanmu menyiapkan bahan kuliah umum tentang sengketa perdata. Apa langkah pertamamu?",
      en: "Your supervisor asks you to help prepare a guest lecture on civil disputes. What is your first step?",
    },
    options: [
      {
        letter: "A",
        text: {
          id: "Menyusun tabel yang membandingkan pendapat ahli dan putusan terbaru.",
          en: "Build a table comparing expert opinions and recent rulings.",
        },
        dims: ["ANL", "IMP"],
      },
      {
        letter: "B",
        text: {
          id: "Memetakan bukti yang masih lemah dan peluang negosiasi kedua pihak.",
          en: "Map the weak evidence and where both sides could negotiate.",
        },
        dims: ["KON", "INV"],
      },
      {
        letter: "C",
        text: {
          id: "Menghitung risikonya dalam angka supaya perusahaan bisa mengambil keputusan.",
          en: "Put the risk into numbers so a company can make a decision.",
        },
        dims: ["BIS", "ANG"],
      },
      {
        letter: "D",
        text: {
          id: "Menghadirkan cerita nyata dari warga yang sedang mencari keadilan.",
          en: "Bring in real stories from people seeking justice.",
        },
        dims: ["SOS", "KON"],
      },
    ],
  },
  {
    prompt: {
      id: "Menjelang akhir semester, ada 4 kegiatan kampus yang dibuka bersamaan. Mana yang langsung kamu daftar?",
      en: "Near the end of term, four campus activities open at once. Which do you sign up for right away?",
    },
    options: [
      {
        letter: "A",
        text: {
          id: "Jurnal hukum: menulis artikel ilmiah dengan rujukan putusan yang lengkap.",
          en: "Law journal: write a scholarly article with full case citations.",
        },
        dims: ["ANL", "GLO"],
      },
      {
        letter: "B",
        text: {
          id: "Peradilan semu: berlatih menuntut, membela, dan memeriksa saksi di sidang.",
          en: "Moot court: practise prosecuting, defending, and questioning witnesses.",
        },
        dims: ["ADV", "KON"],
      },
      {
        letter: "C",
        text: {
          id: "Klinik korporat: mempelajari akuisisi, kekayaan intelektual, dan kepatuhan perusahaan.",
          en: "Corporate clinic: study acquisitions, intellectual property, and company compliance.",
        },
        dims: ["BIS", "GLO"],
      },
      {
        letter: "D",
        text: {
          id: "Bantuan hukum: mendampingi konsultasi gratis untuk warga sekitar kampus.",
          en: "Legal aid: assist with free consultations for residents near campus.",
        },
        dims: ["SOS", "ADV"],
      },
    ],
  },
];

export interface LandingTree {
  id: TreeId;
  /** Indonesian profession label; English comes from CAREER_TREES. */
  role: string;
  /** Short profession name, so neighbours on the wheel never overlap. */
  wheelLabel: BilingualText;
  /** What someone in this job does, in one plain sentence. */
  summary: BilingualText;
  detail: BilingualText;
  traits: BilingualList;
}

/** Wheel order follows the design. */
export const LANDING_TREES: readonly LandingTree[] = [
  {
    id: "jati",
    role: "Advokat Litigasi",
    wheelLabel: { id: "Advokat", en: "Advocate" },
    summary: { id: "Kamu menyusun bukti, lalu membela klien di depan hakim.", en: "You build the evidence, then defend your client before a judge." },
    detail: {
      id: "Seperti pohon jati yang berakar kuat dan kokoh menghadapi badai, Advokat Litigasi berdiri tegak membela hak klien di ruang sidang melalui riset pembuktian dan argumen lisan yang tajam.",
      en: "Like a teak tree, deep-rooted and steady through storms, a litigation advocate stands firm for clients in court through evidence research and sharp oral argument.",
    },
    traits: { id: ["Persuasi Sidang", "Strategi Bukti", "Pembelaan Klien"], en: ["Court Persuasion", "Evidence Strategy", "Client Defense"] },
  },
  {
    id: "bakau",
    role: "Pegiat LBH / NGO",
    wheelLabel: { id: "LBH / NGO", en: "Legal Aid / NGO" },
    summary: { id: "Kamu mendampingi warga yang haknya dilanggar dan memperjuangkannya sampai ke pengadilan.", en: "You stand with people whose rights were violated and take their fight to court." },
    detail: {
      id: "Akar bakau yang menjaga pesisir dari abrasi mencerminkan peran Pegiat LBH dan NGO yang melindungi masyarakat rentan, mengawal hak asasi, dan memperjuangkan keadilan struktural.",
      en: "Mangrove roots protect the coast from erosion, much as legal aid and NGO advocates protect vulnerable communities, uphold human rights, and push for structural justice.",
    },
    traits: { id: ["Advokasi Publik", "Empati Sosial", "Litigasi Struktural"], en: ["Public Advocacy", "Social Empathy", "Structural Litigation"] },
  },
  {
    id: "ketapang",
    role: "Mediator / Arbiter",
    wheelLabel: { id: "Mediator", en: "Mediator" },
    summary: { id: "Kamu jadi pihak netral yang membantu dua pihak bersengketa menemukan jalan keluar.", en: "You are the neutral party who helps two sides in a dispute find a way out." },
    detail: {
      id: "Bertajuk teduh dan simetris, Pohon Ketapang melambangkan Mediator dan Arbiter yang menghadirkan ruang netral untuk mempertemukan dua pihak bersengketa menuju kesepakatan damai.",
      en: "With its shady, symmetrical crown, the ketapang represents mediators and arbiters who create neutral ground where two disputing parties can reach a peaceful agreement.",
    },
    traits: { id: ["Netralitas", "Negosiasi", "Resolusi Konflik"], en: ["Neutrality", "Negotiation", "Conflict Resolution"] },
  },
  {
    id: "mahoni",
    role: "Konsultan Hukum Korporat",
    wheelLabel: { id: "Korporat", en: "Corporate" },
    summary: { id: "Kamu merancang perjanjian saat perusahaan bergabung, dibeli, atau menerima investasi.", en: "You draft the agreements when companies merge, get acquired, or take investment." },
    detail: {
      id: "Kayu mahoni bernilai tinggi karena strukturnya yang rapat dan presisi—sama seperti Konsultan Korporat yang merancang perjanjian M&A, investasi, dan uji tuntas perusahaan.",
      en: "Mahogany is prized for its dense, precise grain, just like the corporate counsel who structures M&A agreements, investments, and company due diligence.",
    },
    traits: { id: ["Uji Tuntas", "Transaksi M&A", "Tata Kelola"], en: ["Due Diligence", "M&A Deals", "Governance"] },
  },
  {
    id: "mangga",
    role: "In-House Counsel",
    wheelLabel: { id: "In-House", en: "In-House" },
    summary: { id: "Kamu jadi penasihat hukum di dalam satu perusahaan dan memeriksa kontraknya sehari-hari.", en: "You advise one company from the inside and review its everyday contracts." },
    detail: {
      id: "Dekat dengan keseharian dan memberi hasil nyata bagi ekosistemnya, In-House Counsel menjadi mitra strategis manajemen dalam meninjau kontrak harian dan memitigasi risiko bisnis.",
      en: "Close to everyday life and generous with results, in-house counsel are management's strategic partners in reviewing daily contracts and reducing business risk.",
    },
    traits: { id: ["Bisnis Harian", "Mitigasi Risiko", "Kontrak Komersial"], en: ["Daily Business", "Risk Mitigation", "Commercial Contracts"] },
  },
  {
    id: "gaharu",
    role: "Kurator & Kepailitan",
    wheelLabel: { id: "Kurator", en: "Insolvency" },
    summary: { id: "Kamu membereskan aset dan utang perusahaan yang kesulitan membayar.", en: "You sort out the assets and debts of companies that can't pay." },
    detail: {
      id: "Bernilai tinggi justru saat menghadapi tekanan, Kurator dan Pengurus PKPU menata ulang kewajiban perusahaan yang kesulitan finansial agar hak kreditur dan debitur terselesaikan adil.",
      en: "Most valuable under pressure, insolvency practitioners reorganise the obligations of distressed companies so creditors and debtors reach a fair settlement.",
    },
    traits: { id: ["Restrukturisasi", "Pemberesan Aset", "Negosiasi Kreditur"], en: ["Restructuring", "Asset Settlement", "Creditor Negotiation"] },
  },
  {
    id: "flamboyan",
    role: "Konsultan HKI & Teknologi",
    wheelLabel: { id: "HKI & Teknologi", en: "IP & Tech" },
    summary: { id: "Kamu melindungi merek, paten, hak cipta, dan data digital.", en: "You protect trademarks, patents, copyright, and digital data." },
    detail: {
      id: "Mekar mencolok dan penuh daya cipta, Pohon Flamboyan menggambarkan Konsultan HKI & Teknologi yang melindungi karya kreatif, paten teknologi, serta kepatuhan data digital.",
      en: "Vivid and creative in bloom, the flamboyant reflects IP and technology consultants who protect creative works, technology patents, and digital data compliance.",
    },
    traits: { id: ["Hak Kekayaan Intelektual", "Regulasi Digital", "Privasi Data"], en: ["Intellectual Property", "Digital Regulation", "Data Privacy"] },
  },
  {
    id: "karet",
    role: "Konsultan & Kuasa Pajak",
    wheelLabel: { id: "Pajak", en: "Tax" },
    summary: { id: "Kamu membantu klien patuh pajak dan membelanya saat ada sengketa pajak.", en: "You help clients follow tax rules and defend them in tax disputes." },
    detail: {
      id: "Lentur namun terukur dalam setiap aliran getahnya, Konsultan Pajak memadukan ketelitian regulasi fiskal dan strategi pembelaan di Pengadilan Pajak.",
      en: "Flexible yet measured like its flowing latex, the tax consultant combines precision in fiscal rules with defense strategy in the Tax Court.",
    },
    traits: { id: ["Hukum Fiskal", "Sengketa Pajak", "Analisis Angka"], en: ["Fiscal Law", "Tax Disputes", "Numbers Analysis"] },
  },
  {
    id: "cemara",
    role: "Notaris / PPAT",
    wheelLabel: { id: "Notaris / PPAT", en: "Notary" },
    summary: { id: "Kamu membuat akta resmi, dari urusan tanah sampai pendirian perusahaan.", en: "You prepare official deeds, from land matters to setting up a company." },
    detail: {
      id: "Tegak, rapi, dan tahan terpaan angin, Notaris & PPAT menjaga kepastian hukum masyarakat lewat pembuatan akta autentik, perjanjian pertanahan, dan pendirian badan usaha.",
      en: "Upright, orderly, and wind-resistant, notaries and land deed officials safeguard legal certainty through authentic deeds, land agreements, and company formation.",
    },
    traits: { id: ["Akta Autentik", "Hukum Pertanahan", "Ketelitian Tinggi"], en: ["Authentic Deeds", "Land Law", "High Precision"] },
  },
  {
    id: "pinus",
    role: "Legal Drafter",
    wheelLabel: { id: "Legal Drafter", en: "Legal Drafter" },
    summary: { id: "Kamu merancang bunyi pasal supaya aturannya jelas dan tidak multitafsir.", en: "You word laws and regulations so they are clear and can't be misread." },
    detail: {
      id: "Tersusun bertingkat dan konsisten, Legal Drafter merumuskan naskah akademik serta pasal peraturan agar jelas, harmonis, dan bebas multitafsir.",
      en: "Layered and consistent, the legal drafter shapes academic papers and regulatory articles so they are clear, harmonised, and free of ambiguity.",
    },
    traits: { id: ["Perancangan Aturan", "Naskah Akademik", "Logika Sistematis"], en: ["Rule Drafting", "Academic Papers", "Systematic Logic"] },
  },
  {
    id: "cendana",
    role: "Compliance & Perbankan",
    wheelLabel: { id: "Compliance", en: "Compliance" },
    summary: { id: "Kamu menjaga bank dan lembaga keuangan tetap patuh aturan dan mencegah pencucian uang.", en: "You keep banks and financial firms within the rules and prevent money laundering." },
    detail: {
      id: "Harumnya terjaga karena kemurniannya; demikian pula Spesialis Compliance menjaga integritas lembaga keuangan dari risiko pelanggaran regulasi dan pencucian uang.",
      en: "Its fragrance lasts because it is pure; likewise, compliance specialists protect financial institutions from regulatory breaches and money laundering.",
    },
    traits: { id: ["Kepatuhan OJK/BI", "Anti-Pencucian Uang", "Audit Internal"], en: ["OJK/BI Compliance", "Anti-Money Laundering", "Internal Audit"] },
  },
  {
    id: "ulin",
    role: "Jaksa",
    wheelLabel: { id: "Jaksa", en: "Prosecutor" },
    summary: { id: "Kamu mewakili negara: meneliti berkas perkara, menyusun dakwaan, dan menuntut di sidang.", en: "You represent the state: examine case files, draft indictments, and prosecute in court." },
    detail: {
      id: "Dikenal sebagai kayu besi Kalimantan yang tak mudah lapuk, Jaksa mewakili negara dalam meneliti berkas perkara, menyusun dakwaan, dan menegakkan keadilan pidana.",
      en: "Known as Borneo ironwood that rarely decays, prosecutors represent the state in examining case files, drafting indictments, and upholding criminal justice.",
    },
    traits: { id: ["Penuntutan Pidana", "Integritas Negara", "Eksekusi Putusan"], en: ["Criminal Prosecution", "State Integrity", "Enforcing Verdicts"] },
  },
  {
    id: "trembesi",
    role: "Hakim",
    wheelLabel: { id: "Hakim", en: "Judge" },
    summary: { id: "Kamu menimbang fakta sidang tanpa memihak, lalu memutus perkara.", en: "You weigh the facts of a trial without taking sides, then decide the case." },
    detail: {
      id: "Kanopinya yang lebar menaungi semua tanpa pilih kasih, mencerminkan Hakim yang menimbang fakta persidangan secara objektif demi menjatuhkan putusan yang adil.",
      en: "Its wide canopy shelters everyone equally, reflecting judges who weigh the facts of a trial objectively to reach a fair verdict.",
    },
    traits: { id: ["Imparsialitas", "Pertimbangan Hukum", "Putusan Adil"], en: ["Impartiality", "Legal Reasoning", "Fair Verdicts"] },
  },
  {
    id: "kayu_manis",
    role: "Penyidik (Polri / KPK)",
    wheelLabel: { id: "Penyidik", en: "Investigator" },
    summary: { id: "Kamu menelusuri fakta, memeriksa saksi, dan mengumpulkan bukti sampai kasusnya terang.", en: "You trace facts, question witnesses, and gather evidence until the case is clear." },
    detail: {
      id: "Aromanya tersingkap lapisan demi lapisan kulit kayu—seperti Penyidik yang menelusuri jejak fakta, memeriksa saksi, dan merangkai alat bukti hingga perkara terang.",
      en: "Its aroma is revealed layer by layer, like investigators who trace facts, question witnesses, and piece evidence together until a case is clear.",
    },
    traits: { id: ["Investigasi Fakta", "Rekonstruksi Bukti", "Ketajaman Analisis"], en: ["Fact Investigation", "Evidence Reconstruction", "Sharp Analysis"] },
  },
  {
    id: "kenari",
    role: "Akademisi & Peneliti",
    wheelLabel: { id: "Akademisi", en: "Academic" },
    summary: { id: "Kamu meneliti hukum, menulis publikasi ilmiah, dan mengajar.", en: "You research law, publish your findings, and teach." },
    detail: {
      id: "Buahnya terlindung cangkang keras yang kaya nutrisi; Akademisi & Peneliti menggali teori dan yurisprudensi secara mendalam untuk melahirkan pemikiran hukum baru.",
      en: "Its fruit is protected by a hard, nutrient-rich shell; academics and researchers dig deep into theory and case law to produce new legal thinking.",
    },
    traits: { id: ["Riset Doktrinal", "Publikasi Ilmiah", "Pengajaran"], en: ["Doctrinal Research", "Scholarly Publishing", "Teaching"] },
  },
  {
    id: "kelapa",
    role: "Diplomat / Hukum Internasional",
    wheelLabel: { id: "Diplomat", en: "Diplomat" },
    summary: { id: "Kamu merundingkan perjanjian antarnegara dan bekerja di forum internasional.", en: "You negotiate treaties between countries and work in international forums." },
    detail: {
      id: "Tumbuh di tepi samudra dan terhubung ke berbagai pulau, Diplomat Hukum Internasional menjembatani perjanjian bilateral, arbitrase lintas batas, dan forum global.",
      en: "Growing by the ocean and linked to many islands, international law diplomats bridge bilateral treaties, cross-border arbitration, and global forums.",
    },
    traits: { id: ["Diplomasi Global", "Perjanjian Lintas Batas", "Komunikasi Multikultural"], en: ["Global Diplomacy", "Cross-Border Treaties", "Multicultural Communication"] },
  },
];
