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
  title: BilingualText;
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
        title: { id: "Riset Argumen", en: "Argument Research" },
        text: {
          id: "Membaca putusan terkait dan merangkum logika hukumnya untuk tim.",
          en: "Read related rulings and summarise their legal logic for the team.",
        },
        dims: ["ANL", "DOK"],
      },
      {
        letter: "B",
        title: { id: "Pembicara Utama", en: "Lead Speaker" },
        text: {
          id: "Menyampaikan pembelaan lisan dan menjawab interupsi dewan juri.",
          en: "Deliver the oral defense and answer questions from the judges.",
        },
        dims: ["ADV", "KON"],
      },
      {
        letter: "C",
        title: { id: "Telaah Kontrak", en: "Contract Review" },
        text: {
          id: "Memeriksa konsistensi istilah dan dampak bisnis di setiap pasal.",
          en: "Check consistent terms and the business impact of each clause.",
        },
        dims: ["BIS", "DOK"],
      },
      {
        letter: "D",
        title: { id: "Keadilan Sosial", en: "Social Justice" },
        text: {
          id: "Menelusuri bagaimana aturan berdampak pada warga yang terdampak.",
          en: "Explore how the rules affect the people they touch.",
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
        title: { id: "Matriks Pasal", en: "Article Matrix" },
        text: {
          id: "Menyusun tabel perbandingan doktrin dan yurisprudensi terbaru.",
          en: "Build a comparison table of doctrine and recent case law.",
        },
        dims: ["ANL", "IMP"],
      },
      {
        letter: "B",
        title: { id: "Strategi Sidang", en: "Trial Strategy" },
        text: {
          id: "Memetakan celah pembuktian dan langkah negosiasi kedua pihak.",
          en: "Map evidence gaps and negotiation moves for both sides.",
        },
        dims: ["KON", "INV"],
      },
      {
        letter: "C",
        title: { id: "Risiko Bisnis", en: "Business Risk" },
        text: {
          id: "Menerjemahkan risiko hukum ke angka dan keputusan manajemen.",
          en: "Translate legal risk into numbers and management decisions.",
        },
        dims: ["BIS", "ANG"],
      },
      {
        letter: "D",
        title: { id: "Suara Warga", en: "Community Voices" },
        text: {
          id: "Menghadirkan cerita nyata dari masyarakat pencari keadilan.",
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
        title: { id: "Jurnal Hukum", en: "Law Journal" },
        text: {
          id: "Menulis artikel ilmiah hukum dengan sitasi putusan lengkap.",
          en: "Write a scholarly legal article with full case citations.",
        },
        dims: ["ANL", "GLO"],
      },
      {
        letter: "B",
        title: { id: "Peradilan Semu", en: "Moot Court" },
        text: {
          id: "Berlatih menyusun surat tuntutan, pledoi, dan pemeriksaan saksi.",
          en: "Practise indictments, closing defenses, and witness examination.",
        },
        dims: ["ADV", "KON"],
      },
      {
        letter: "C",
        title: { id: "Klinik Korporat", en: "Corporate Clinic" },
        text: {
          id: "Mempelajari transaksi akuisisi, HKI, dan kepatuhan korporat.",
          en: "Study acquisitions, IP, and corporate compliance.",
        },
        dims: ["BIS", "GLO"],
      },
      {
        letter: "D",
        title: { id: "Bantuan Hukum", en: "Legal Aid" },
        text: {
          id: "Mendampingi konsultasi hukum gratis bagi warga sekitar kampus.",
          en: "Assist with free legal consultations for residents near campus.",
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
  summary: BilingualText;
  detail: BilingualText;
  traits: BilingualList;
}

/** Wheel order follows the design. */
export const LANDING_TREES: readonly LandingTree[] = [
  {
    id: "jati",
    role: "Advokat Litigasi",
    summary: { id: "Persuasi ruang sidang, strategi pembuktian, dan pembelaan klien.", en: "Courtroom persuasion, evidence strategy, and client defense." },
    detail: {
      id: "Seperti pohon jati yang berakar kuat dan kokoh menghadapi badai, Advokat Litigasi berdiri tegak membela hak klien di ruang sidang melalui riset pembuktian dan argumen lisan yang tajam.",
      en: "Like a teak tree, deep-rooted and steady through storms, a litigation advocate stands firm for clients in court through evidence research and sharp oral argument.",
    },
    traits: { id: ["Persuasi Sidang", "Strategi Bukti", "Pembelaan Klien"], en: ["Court Persuasion", "Evidence Strategy", "Client Defense"] },
  },
  {
    id: "bakau",
    role: "Pegiat LBH / NGO",
    summary: { id: "Advokasi hak publik, pendampingan warga, dan keadilan sosial.", en: "Public rights advocacy, community support, and social justice." },
    detail: {
      id: "Akar bakau yang menjaga pesisir dari abrasi mencerminkan peran Pegiat LBH dan NGO yang melindungi masyarakat rentan, mengawal hak asasi, dan memperjuangkan keadilan struktural.",
      en: "Mangrove roots protect the coast from erosion, much as legal aid and NGO advocates protect vulnerable communities, uphold human rights, and push for structural justice.",
    },
    traits: { id: ["Advokasi Publik", "Empati Sosial", "Litigasi Struktural"], en: ["Public Advocacy", "Social Empathy", "Structural Litigation"] },
  },
  {
    id: "ketapang",
    role: "Mediator / Arbiter",
    summary: { id: "Penyelesaian sengketa netral melalui dialog dan kompromi.", en: "Neutral dispute resolution through dialogue and compromise." },
    detail: {
      id: "Bertajuk teduh dan simetris, Pohon Ketapang melambangkan Mediator dan Arbiter yang menghadirkan ruang netral untuk mempertemukan dua pihak bersengketa menuju kesepakatan damai.",
      en: "With its shady, symmetrical crown, the ketapang represents mediators and arbiters who create neutral ground where two disputing parties can reach a peaceful agreement.",
    },
    traits: { id: ["Netralitas", "Negosiasi", "Resolusi Konflik"], en: ["Neutrality", "Negotiation", "Conflict Resolution"] },
  },
  {
    id: "mahoni",
    role: "Konsultan Hukum Korporat",
    summary: { id: "Transaksi perusahaan, merger, akuisisi, dan tata kelola bisnis.", en: "Corporate transactions, mergers, acquisitions, and governance." },
    detail: {
      id: "Kayu mahoni bernilai tinggi karena strukturnya yang rapat dan presisi—sama seperti Konsultan Korporat yang merancang perjanjian M&A, investasi, dan uji tuntas perusahaan.",
      en: "Mahogany is prized for its dense, precise grain, just like the corporate counsel who structures M&A agreements, investments, and company due diligence.",
    },
    traits: { id: ["Uji Tuntas", "Transaksi M&A", "Tata Kelola"], en: ["Due Diligence", "M&A Deals", "Governance"] },
  },
  {
    id: "mangga",
    role: "In-House Counsel",
    summary: { id: "Penasihat hukum internal yang menjaga operasional bisnis sehari-hari.", en: "In-house legal advice that keeps daily business running." },
    detail: {
      id: "Dekat dengan keseharian dan memberi hasil nyata bagi ekosistemnya, In-House Counsel menjadi mitra strategis manajemen dalam meninjau kontrak harian dan memitigasi risiko bisnis.",
      en: "Close to everyday life and generous with results, in-house counsel are management's strategic partners in reviewing daily contracts and reducing business risk.",
    },
    traits: { id: ["Bisnis Harian", "Mitigasi Risiko", "Kontrak Komersial"], en: ["Daily Business", "Risk Mitigation", "Commercial Contracts"] },
  },
  {
    id: "gaharu",
    role: "Kurator & Kepailitan",
    summary: { id: "Pemberesan aset, PKPU, dan restrukturisasi utang usaha.", en: "Asset settlement, debt moratoriums, and business restructuring." },
    detail: {
      id: "Bernilai tinggi justru saat menghadapi tekanan, Kurator dan Pengurus PKPU menata ulang kewajiban perusahaan yang kesulitan finansial agar hak kreditur dan debitur terselesaikan adil.",
      en: "Most valuable under pressure, insolvency practitioners reorganise the obligations of distressed companies so creditors and debtors reach a fair settlement.",
    },
    traits: { id: ["Restrukturisasi", "Pemberesan Aset", "Negosiasi Kreditur"], en: ["Restructuring", "Asset Settlement", "Creditor Negotiation"] },
  },
  {
    id: "flamboyan",
    role: "Konsultan HKI & Teknologi",
    summary: { id: "Merek, paten, hak cipta, serta regulasi inovasi digital.", en: "Trademarks, patents, copyright, and digital innovation rules." },
    detail: {
      id: "Mekar mencolok dan penuh daya cipta, Pohon Flamboyan menggambarkan Konsultan HKI & Teknologi yang melindungi karya kreatif, paten teknologi, serta kepatuhan data digital.",
      en: "Vivid and creative in bloom, the flamboyant reflects IP and technology consultants who protect creative works, technology patents, and digital data compliance.",
    },
    traits: { id: ["Hak Kekayaan Intelektual", "Regulasi Digital", "Privasi Data"], en: ["Intellectual Property", "Digital Regulation", "Data Privacy"] },
  },
  {
    id: "karet",
    role: "Konsultan & Kuasa Pajak",
    summary: { id: "Kepatuhan fiskal, sengketa pajak, dan struktur keuangan.", en: "Fiscal compliance, tax disputes, and financial structure." },
    detail: {
      id: "Lentur namun terukur dalam setiap aliran getahnya, Konsultan Pajak memadukan ketelitian regulasi fiskal dan strategi pembelaan di Pengadilan Pajak.",
      en: "Flexible yet measured like its flowing latex, the tax consultant combines precision in fiscal rules with defense strategy in the Tax Court.",
    },
    traits: { id: ["Hukum Fiskal", "Sengketa Pajak", "Analisis Angka"], en: ["Fiscal Law", "Tax Disputes", "Numbers Analysis"] },
  },
  {
    id: "cemara",
    role: "Notaris / PPAT",
    summary: { id: "Akta autentik, pertanahan, dan ketelitian dokumen hukum.", en: "Authentic deeds, land law, and precise legal documents." },
    detail: {
      id: "Tegak, rapi, dan tahan terpaan angin, Notaris & PPAT menjaga kepastian hukum masyarakat lewat pembuatan akta autentik, perjanjian pertanahan, dan pendirian badan usaha.",
      en: "Upright, orderly, and wind-resistant, notaries and land deed officials safeguard legal certainty through authentic deeds, land agreements, and company formation.",
    },
    traits: { id: ["Akta Autentik", "Hukum Pertanahan", "Ketelitian Tinggi"], en: ["Authentic Deeds", "Land Law", "High Precision"] },
  },
  {
    id: "pinus",
    role: "Legal Drafter",
    summary: { id: "Perancangan peraturan perundang-undangan yang sistematis.", en: "Systematic drafting of laws and regulations." },
    detail: {
      id: "Tersusun bertingkat dan konsisten, Legal Drafter merumuskan naskah akademik serta pasal peraturan agar jelas, harmonis, dan bebas multitafsir.",
      en: "Layered and consistent, the legal drafter shapes academic papers and regulatory articles so they are clear, harmonised, and free of ambiguity.",
    },
    traits: { id: ["Perancangan Aturan", "Naskah Akademik", "Logika Sistematis"], en: ["Rule Drafting", "Academic Papers", "Systematic Logic"] },
  },
  {
    id: "cendana",
    role: "Compliance & Perbankan",
    summary: { id: "Kepatuhan regulasi keuangan, anti-pencucian uang, dan audit.", en: "Financial regulation, anti-money laundering, and audit." },
    detail: {
      id: "Harumnya terjaga karena kemurniannya; demikian pula Spesialis Compliance menjaga integritas lembaga keuangan dari risiko pelanggaran regulasi dan pencucian uang.",
      en: "Its fragrance lasts because it is pure; likewise, compliance specialists protect financial institutions from regulatory breaches and money laundering.",
    },
    traits: { id: ["Kepatuhan OJK/BI", "Anti-Pencucian Uang", "Audit Internal"], en: ["OJK/BI Compliance", "Anti-Money Laundering", "Internal Audit"] },
  },
  {
    id: "ulin",
    role: "Jaksa",
    summary: { id: "Penuntutan pidana, penyidikan berkas, dan penegakan hukum.", en: "Criminal prosecution, case file review, and law enforcement." },
    detail: {
      id: "Dikenal sebagai kayu besi Kalimantan yang tak mudah lapuk, Jaksa mewakili negara dalam meneliti berkas perkara, menyusun dakwaan, dan menegakkan keadilan pidana.",
      en: "Known as Borneo ironwood that rarely decays, prosecutors represent the state in examining case files, drafting indictments, and upholding criminal justice.",
    },
    traits: { id: ["Penuntutan Pidana", "Integritas Negara", "Eksekusi Putusan"], en: ["Criminal Prosecution", "State Integrity", "Enforcing Verdicts"] },
  },
  {
    id: "trembesi",
    role: "Hakim",
    summary: { id: "Penilaian imparsial atas fakta sidang untuk memutus perkara.", en: "Impartial judgment of trial facts to decide cases." },
    detail: {
      id: "Kanopinya yang lebar menaungi semua tanpa pilih kasih, mencerminkan Hakim yang menimbang fakta persidangan secara objektif demi menjatuhkan putusan yang adil.",
      en: "Its wide canopy shelters everyone equally, reflecting judges who weigh the facts of a trial objectively to reach a fair verdict.",
    },
    traits: { id: ["Imparsialitas", "Pertimbangan Hukum", "Putusan Adil"], en: ["Impartiality", "Legal Reasoning", "Fair Verdicts"] },
  },
  {
    id: "kayu_manis",
    role: "Penyidik (Polri / KPK)",
    summary: { id: "Investigasi fakta, pengumpulan alat bukti, dan penelusuran kasus.", en: "Fact investigation, evidence gathering, and case tracing." },
    detail: {
      id: "Aromanya tersingkap lapisan demi lapisan kulit kayu—seperti Penyidik yang menelusuri jejak fakta, memeriksa saksi, dan merangkai alat bukti hingga perkara terang.",
      en: "Its aroma is revealed layer by layer, like investigators who trace facts, question witnesses, and piece evidence together until a case is clear.",
    },
    traits: { id: ["Investigasi Fakta", "Rekonstruksi Bukti", "Ketajaman Analisis"], en: ["Fact Investigation", "Evidence Reconstruction", "Sharp Analysis"] },
  },
  {
    id: "kenari",
    role: "Akademisi & Peneliti",
    summary: { id: "Riset doktrinal, publikasi ilmiah, dan pengajaran hukum.", en: "Doctrinal research, scholarly publishing, and legal teaching." },
    detail: {
      id: "Buahnya terlindung cangkang keras yang kaya nutrisi; Akademisi & Peneliti menggali teori dan yurisprudensi secara mendalam untuk melahirkan pemikiran hukum baru.",
      en: "Its fruit is protected by a hard, nutrient-rich shell; academics and researchers dig deep into theory and case law to produce new legal thinking.",
    },
    traits: { id: ["Riset Doktrinal", "Publikasi Ilmiah", "Pengajaran"], en: ["Doctrinal Research", "Scholarly Publishing", "Teaching"] },
  },
  {
    id: "kelapa",
    role: "Diplomat / Hukum Internasional",
    summary: { id: "Perjanjian lintas negara, diplomasi, dan hukum global.", en: "Cross-border treaties, diplomacy, and global law." },
    detail: {
      id: "Tumbuh di tepi samudra dan terhubung ke berbagai pulau, Diplomat Hukum Internasional menjembatani perjanjian bilateral, arbitrase lintas batas, dan forum global.",
      en: "Growing by the ocean and linked to many islands, international law diplomats bridge bilateral treaties, cross-border arbitration, and global forums.",
    },
    traits: { id: ["Diplomasi Global", "Perjanjian Lintas Batas", "Komunikasi Multikultural"], en: ["Global Diplomacy", "Cross-Border Treaties", "Multicultural Communication"] },
  },
];
