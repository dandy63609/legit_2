import type { BilingualText, TreeId } from "@/types/legit";

export interface Branch {
  name: BilingualText;
  about: BilingualText;
  nextStep: BilingualText;
}

export interface PremiumProfession {
  /** Daily tasks, shown without naming the profession. */
  tasks: BilingualText[];
  /** The hard sides of the work. */
  truths: BilingualText[];
  /** The four specializations. */
  branches: Branch[];
  /** Option i always stands for branch i; the page shuffles what the student sees. */
  questions: { prompt: BilingualText; options: BilingualText[] }[];
}

/**
 * Question bank of the Premium test. Specializations, hard sides and answer options come from the
 * team's document "Bank Soal dan Skoring Tes Lanjutan"; tasks and question prompts were written for
 * Premium. All of it is a draft until practitioners have reviewed it. Changing the order of any list
 * changes what saved answers mean.
 */
export const PREMIUM_BANK: Record<TreeId, PremiumProfession> = {
  jati: {
    tasks: [
      { id: "Menyusun pertanyaan untuk saksi yang akan diperiksa di sidang besok.", en: "Preparing questions for a witness who will testify in court tomorrow." },
      { id: "Membantah argumen pihak lawan secara lisan di depan hakim.", en: "Rebutting the other side's arguments out loud before a judge." },
      { id: "Menulis pembelaan untuk klien yang sedang diadili.", en: "Writing the defence for a client who is on trial." },
      { id: "Mencari celah dalam bukti yang diajukan pihak lawan.", en: "Looking for weak spots in the evidence the other side submitted." },
      { id: "Menemui klien yang panik dan menjelaskan peluang perkaranya dengan jujur.", en: "Meeting a panicked client and explaining their chances honestly." },
      { id: "Memutuskan strategi: melawan sampai putusan atau menawarkan damai.", en: "Deciding the strategy: fight until the verdict or offer a settlement." },
      { id: "Menghadiri tiga sidang perkara berbeda dalam satu minggu.", en: "Attending three hearings for different cases in one week." },
      { id: "Menyusun memori banding setelah klienmu kalah di tingkat pertama.", en: "Drafting an appeal after your client lost in the first court." },
    ],
    truths: [
      { id: "Sering lembur menyiapkan sidang, termasuk di akhir pekan", en: "Often working late to prepare for hearings, weekends included" },
      { id: "Penghasilan di tahun-tahun awal magang bisa kecil", en: "Income can be low in the first years of apprenticeship" },
      { id: "Kadang harus membela klien yang tidak kamu sukai", en: "Sometimes you must defend a client you don't like" },
    ],
    branches: [
      {
        name: { id: "Litigasi pidana", en: "Criminal litigation" },
        about: { id: "Mendampingi tersangka dan terdakwa dari penyidikan sampai putusan.", en: "Assisting suspects and defendants from investigation to verdict." },
        nextStep: { id: "Ikut moot court pidana dan magang di kantor advokat pidana atau LBH.", en: "Join a criminal moot court and intern at a criminal defence firm or legal aid institute." },
      },
      {
        name: { id: "Litigasi perdata & bisnis", en: "Civil & business litigation" },
        about: { id: "Menangani gugatan wanprestasi, perbuatan melawan hukum, dan sengketa usaha.", en: "Handling breach of contract, tort and business disputes." },
        nextStep: { id: "Dalami hukum acara perdata dan hukum kontrak; ikut lomba peradilan semu perdata.", en: "Study civil procedure and contract law in depth; join a civil moot court competition." },
      },
      {
        name: { id: "Hukum keluarga & waris", en: "Family & inheritance law" },
        about: { id: "Perceraian, hak asuh anak, harta bersama, dan sengketa waris.", en: "Divorce, child custody, marital property and inheritance disputes." },
        nextStep: { id: "Ambil mata kuliah hukum perkawinan dan waris; amati sidang di Pengadilan Agama.", en: "Take courses in marriage and inheritance law; observe hearings at a Religious Court." },
      },
      {
        name: { id: "Sengketa publik (TUN & konstitusi)", en: "Public disputes (administrative & constitutional)" },
        about: { id: "Menggugat keputusan pejabat dan menguji undang-undang di MK.", en: "Challenging officials' decisions and testing laws at the Constitutional Court." },
        nextStep: { id: "Pelajari hukum administrasi negara; ikut lomba peradilan semu Mahkamah Konstitusi.", en: "Study administrative law; join a Constitutional Court moot competition." },
      },
    ],
    questions: [
      {
        prompt: { id: "Berkas mana yang paling ingin kamu tangani?", en: "Which case file would you most like to handle?" },
        options: [
          { id: "Terdakwa penggelapan yang sidang minggu depan", en: "An embezzlement defendant whose hearing is next week" },
          { id: "Gugatan distributor yang belum dibayar pabrik", en: "A lawsuit by a distributor a factory hasn't paid" },
          { id: "Perebutan hak asuh anak setelah perceraian", en: "A child custody battle after a divorce" },
          { id: "Gugatan warga terhadap izin tambang dari pemda", en: "Residents suing over a mining permit issued by local government" },
        ],
      },
      {
        prompt: { id: "Sidang mana yang paling ingin kamu ikuti?", en: "Which hearing would you most like to attend?" },
        options: [
          { id: "Anaknya ditahan polisi semalam", en: "Questioning the key witness in a fraud case" },
          { id: "Usahanya belum dibayar mitra Rp800 juta", en: "Documentary evidence in a contract dispute" },
          { id: "Ia ingin membuat wasiat sebelum operasi besar", en: "Mediation between siblings dividing an inheritance" },
          { id: "Tanahnya kena proyek jalan tol dengan ganti rugi kecil", en: "A judicial review hearing at the Constitutional Court" },
        ],
      },
      {
        prompt: { id: "Klien mana yang paling ingin kamu bantu?", en: "Which client would you most like to help?" },
        options: [
          { id: "Pemeriksaan saksi kunci kasus penipuan", en: "Their child was detained by police last night" },
          { id: "Pembuktian surat dalam sengketa kontrak", en: "Their business partner owes them Rp800 million" },
          { id: "Mediasi pembagian warisan antarsaudara", en: "They want to make a will before major surgery" },
          { id: "Sidang uji materi di Mahkamah Konstitusi", en: "Their land is taken for a toll road with little compensation" },
        ],
      },
      {
        prompt: { id: "Topik apa yang paling betah kamu riset berjam-jam?", en: "Which topic could you research for hours?" },
        options: [
          { id: "Unsur pasal penipuan dalam KUHP baru", en: "The elements of fraud in the new Criminal Code" },
          { id: "Putusan-putusan soal ganti rugi wanprestasi", en: "Court decisions on damages for breach of contract" },
          { id: "Aturan harta bersama dalam perkawinan", en: "Rules on marital property" },
          { id: "Asas-asas umum pemerintahan yang baik", en: "General principles of good governance" },
        ],
      },
      {
        prompt: { id: "Sepuluh tahun lagi, kamu ingin dikenal sebagai apa?", en: "Ten years from now, what do you want to be known as?" },
        options: [
          { id: "Pembela pidana yang tidak pernah gentar", en: "A criminal defender who never backs down" },
          { id: "Litigator andalan perusahaan", en: "The litigator companies rely on" },
          { id: "Advokat keluarga yang paling dipercaya", en: "The most trusted family lawyer" },
          { id: "Advokat yang berani menggugat kebijakan negara", en: "A lawyer who dares to challenge state policy" },
        ],
      },
    ],
  },
  ulin: {
    tasks: [
      { id: "Menyusun surat dakwaan dari berkas perkara yang dikirim polisi.", en: "Drafting an indictment from the case file sent by the police." },
      { id: "Menentukan apakah bukti sudah cukup untuk membawa perkara ke pengadilan.", en: "Deciding whether the evidence is enough to take a case to court." },
      { id: "Membacakan tuntutan hukuman di depan terdakwa dan keluarga korban.", en: "Reading out the sentence you demand in front of the defendant and the victim's family." },
      { id: "Mengembalikan berkas ke penyidik dengan daftar kekurangan yang harus dilengkapi.", en: "Returning a file to investigators with a list of what is missing." },
      { id: "Memastikan putusan hakim benar-benar dijalankan setelah sidang selesai.", en: "Making sure the judge's verdict is actually carried out after the trial." },
      { id: "Mewakili kepentingan negara dan korban, bukan klien pribadi.", en: "Representing the state and victims rather than a private client." },
      { id: "Menghadirkan saksi dan barang bukti untuk membuktikan kesalahan terdakwa.", en: "Bringing witnesses and exhibits to prove a defendant's guilt." },
      { id: "Mempertimbangkan apakah perkara ringan lebih baik diselesaikan lewat pemulihan daripada hukuman.", en: "Weighing whether a minor case is better resolved through restoration than punishment." },
    ],
    truths: [
      { id: "Bisa ditempatkan di daerah terpencil mana pun di Indonesia", en: "You can be posted to any remote area in Indonesia" },
      { id: "Penghasilan mengikuti skala gaji ASN, bukan harga pasar", en: "Pay follows the civil service scale, not market rates" },
      { id: "Harus patuh pada hierarki dan perintah atasan", en: "You must obey the hierarchy and your superiors' orders" },
    ],
    branches: [
      {
        name: { id: "Pidana umum", en: "General crimes" },
        about: { id: "Menuntut perkara seperti pembunuhan, pencurian, narkotika, dan penganiayaan.", en: "Prosecuting cases such as murder, theft, drugs and assault." },
        nextStep: { id: "Pelajari KUHP baru dan keadilan restoratif; ikut moot court sebagai penuntut umum.", en: "Study the new Criminal Code and restorative justice; join a moot court as prosecutor." },
      },
      {
        name: { id: "Pidana khusus", en: "Special crimes" },
        about: { id: "Menyidik dan menuntut korupsi, pencucian uang, dan kejahatan ekonomi.", en: "Investigating and prosecuting corruption, money laundering and economic crime." },
        nextStep: { id: "Dalami hukum tindak pidana korupsi dan dasar akuntansi forensik.", en: "Study anti-corruption law and the basics of forensic accounting." },
      },
      {
        name: { id: "Perdata & TUN (Jaksa Pengacara Negara)", en: "Civil & administrative (State Attorney)" },
        about: { id: "Mewakili negara dan BUMN/BUMD dalam perkara perdata dan tata usaha negara.", en: "Representing the state and state-owned companies in civil and administrative cases." },
        nextStep: { id: "Perkuat hukum perdata dan administrasi negara; pelajari pemulihan aset negara.", en: "Strengthen your civil and administrative law; study recovery of state assets." },
      },
      {
        name: { id: "Intelijen kejaksaan", en: "Prosecution intelligence" },
        about: { id: "Penyelidikan, pengamanan pembangunan, dan pelacakan buronan.", en: "Inquiries, safeguarding development projects and tracking fugitives." },
        nextStep: { id: "Latih analisis informasi dan pelajari tugas bidang intelijen dalam UU Kejaksaan.", en: "Practise analysing information and study the intelligence role in the Prosecution Law." },
      },
    ],
    questions: [
      {
        prompt: { id: "Di seksi mana kamu paling ingin bekerja?", en: "Which section would you most like to work in?" },
        options: [
          { id: "Seksi Pidana Umum yang menangani pembunuhan dan pencurian", en: "General Crimes, handling murder and theft" },
          { id: "Seksi Pidana Khusus yang menyidik korupsi dana desa", en: "Special Crimes, investigating village fund corruption" },
          { id: "Seksi Datun yang mewakili pemda dalam gugatan perdata", en: "Civil and Administrative, representing local government in lawsuits" },
          { id: "Seksi Intelijen yang memburu terpidana buron", en: "Intelligence, hunting convicted fugitives" },
        ],
      },
      {
        prompt: { id: "Pekerjaan mana yang paling ingin kamu kerjakan minggu ini?", en: "Which task would you most like to do this week?" },
        options: [
          { id: "Menyusun surat dakwaan kasus penganiayaan", en: "Drafting an indictment in an assault case" },
          { id: "Menghitung kerugian negara bersama auditor", en: "Calculating state losses with an auditor" },
          { id: "Menyusun pendapat hukum untuk BUMD yang digugat", en: "Writing a legal opinion for a regional company being sued" },
          { id: "Mencocokkan data perjalanan seorang buronan", en: "Cross-checking a fugitive's travel data" },
        ],
      },
      {
        prompt: { id: "Momen kerja mana yang paling membuatmu bersemangat?", en: "Which moment at work would excite you most?" },
        options: [
          { id: "Membacakan tuntutan di depan keluarga korban", en: "Reading the sentencing demand before the victim's family" },
          { id: "Membongkar aliran suap lewat rekening keluarga", en: "Uncovering bribes that flowed through family accounts" },
          { id: "Memenangkan gugatan yang memulihkan aset negara", en: "Winning a lawsuit that recovers state assets" },
          { id: "Menyusun laporan intelijen yang mencegah masalah besar", en: "Writing an intelligence report that prevents serious trouble" },
        ],
      },
      {
        prompt: { id: "Topik mana yang paling ingin kamu diskusikan dengan jaksa senior?", en: "Which topic would you most like to discuss with a senior prosecutor?" },
        options: [
          { id: "Jaksa teladan yang menuntaskan ratusan perkara", en: "Restorative justice for minor cases" },
          { id: "Jaksa yang memenjarakan koruptor kelas kakap", en: "Strategies for charging corrupt corporations" },
          { id: "Jaksa yang menyelamatkan triliunan aset negara", en: "The prosecutor's role as the state's lawyer" },
          { id: "Jaksa yang menangkap buron belasan tahun", en: "How the fugitive-hunting team works" },
        ],
      },
      {
        prompt: { id: "Di akhir karier, kamu ingin dihargai sebagai apa?", en: "At the end of your career, what would you want to be honoured as?" },
        options: [
          { id: "Keadilan restoratif untuk perkara ringan", en: "A model prosecutor who completed hundreds of cases" },
          { id: "Strategi menjerat korporasi pelaku korupsi", en: "The prosecutor who jailed top-level corruptors" },
          { id: "Peran jaksa sebagai pengacara negara", en: "The prosecutor who saved trillions in state assets" },
          { id: "Cara kerja tim tangkap buron", en: "The prosecutor who caught a long-time fugitive" },
        ],
      },
    ],
  },
  trembesi: {
    tasks: [
      { id: "Mendengarkan kedua pihak sampai selesai tanpa menunjukkan pendapatmu.", en: "Listening to both sides to the end without showing your opinion." },
      { id: "Menulis pertimbangan putusan yang menjelaskan kenapa satu pihak kalah.", en: "Writing the reasoning that explains why one side lost." },
      { id: "Menilai saksi mana yang lebih bisa dipercaya.", en: "Judging which witness is more believable." },
      { id: "Bermusyawarah dengan dua hakim lain yang pendapatnya berbeda.", en: "Deliberating with two other judges who disagree." },
      { id: "Memimpin sidang dan menertibkan pihak yang saling memotong.", en: "Presiding over a hearing and keeping order when people interrupt each other." },
      { id: "Membaca seluruh berkas perkara setebal ratusan halaman sebelum sidang.", en: "Reading a case file hundreds of pages long before the hearing." },
      { id: "Menjatuhkan hukuman yang menurutmu adil walaupun tidak populer.", en: "Handing down a sentence you find fair even if it is unpopular." },
      { id: "Menolak bertemu pihak berperkara di luar sidang demi menjaga netralitas.", en: "Refusing to meet the parties outside court to stay neutral." },
    ],
    truths: [
      { id: "Harus membatasi pergaulan demi menjaga independensi", en: "You must limit your social life to protect your independence" },
      { id: "Siap dimutasi ke pengadilan di daerah mana pun", en: "You must be ready to transfer to a court in any region" },
      { id: "Putusanmu hampir selalu membuat satu pihak kecewa", en: "Your rulings will almost always disappoint one side" },
    ],
    branches: [
      {
        name: { id: "Hakim pidana", en: "Criminal judge" },
        about: { id: "Memeriksa dan memutus perkara pidana di pengadilan negeri.", en: "Examining and deciding criminal cases in district courts." },
        nextStep: { id: "Biasakan membaca putusan pidana dan pelajari hukum pembuktian.", en: "Get used to reading criminal rulings and study the law of evidence." },
      },
      {
        name: { id: "Hakim perdata & niaga", en: "Civil & commercial judge" },
        about: { id: "Sengketa perdata, kepailitan, dan HKI di pengadilan negeri dan niaga.", en: "Civil disputes, bankruptcy and IP in district and commercial courts." },
        nextStep: { id: "Dalami hukum perdata, kepailitan, dan HKI; amati sidang Pengadilan Niaga.", en: "Study civil, bankruptcy and IP law in depth; observe Commercial Court hearings." },
      },
      {
        name: { id: "Hakim peradilan agama", en: "Religious court judge" },
        about: { id: "Perkawinan, waris, wakaf, dan ekonomi syariah bagi umat Islam.", en: "Marriage, inheritance, endowments and sharia economy for Muslims." },
        nextStep: { id: "Pelajari hukum keluarga Islam dan Kompilasi Hukum Islam; amati sidang Pengadilan Agama.", en: "Study Islamic family law and the Compilation of Islamic Law; observe Religious Court hearings." },
      },
      {
        name: { id: "Hakim tata usaha negara", en: "Administrative court judge" },
        about: { id: "Menguji keputusan pejabat pemerintahan.", en: "Reviewing decisions made by government officials." },
        nextStep: { id: "Dalami hukum administrasi negara dan UU Administrasi Pemerintahan.", en: "Study administrative law and the Government Administration Law in depth." },
      },
    ],
    questions: [
      {
        prompt: { id: "Perkara mana yang paling ingin kamu periksa?", en: "Which case would you most like to hear?" },
        options: [
          { id: "Perkara narkotika dengan banyak saksi", en: "A drugs case with many witnesses" },
          { id: "Sengketa merek dua perusahaan di Pengadilan Niaga", en: "A trademark dispute between two companies in the Commercial Court" },
          { id: "Perkara cerai dan hak asuh di Pengadilan Agama", en: "A divorce and custody case in the Religious Court" },
          { id: "Gugatan pegawai yang diberhentikan pejabat", en: "A lawsuit by an employee dismissed by an official" },
        ],
      },
      {
        prompt: { id: "Putusan mana yang paling ingin kamu bedah?", en: "Which ruling would you most like to analyse?" },
        options: [
          { id: "Putusan bebas yang memicu protes publik", en: "An acquittal that sparked public protest" },
          { id: "Putusan pailit sebuah maskapai", en: "The bankruptcy of an airline" },
          { id: "Putusan pembagian waris menurut hukum Islam", en: "The division of an estate under Islamic law" },
          { id: "Putusan yang membatalkan izin bangunan", en: "A ruling that cancelled a building permit" },
        ],
      },
      {
        prompt: { id: "Pertimbangan mana yang paling menarik untuk kamu putuskan?", en: "Which question would you find most interesting to decide?" },
        options: [
          { id: "Berat ringannya hukuman bagi pelaku yang masih muda", en: "How heavy a sentence a young offender should get" },
          { id: "Besaran ganti rugi yang adil", en: "What amount of damages is fair" },
          { id: "Upaya terakhir mendamaikan pasangan sebelum diputus cerai", en: "A last effort to reconcile a couple before their divorce" },
          { id: "Apakah pejabat menyalahgunakan wewenangnya", en: "Whether an official abused their authority" },
        ],
      },
      {
        prompt: { id: "Mata kuliah mana yang paling ingin kamu ambil?", en: "Which course would you most like to take?" },
        options: [
          { id: "Hukum pembuktian pidana", en: "Criminal evidence law" },
          { id: "Hukum kepailitan dan HKI", en: "Bankruptcy and IP law" },
          { id: "Hukum keluarga Islam", en: "Islamic family law" },
          { id: "Hukum administrasi negara", en: "Administrative law" },
        ],
      },
      {
        prompt: { id: "Kursi hakim mana yang paling kamu bayangkan?", en: "Which judge's seat do you picture yourself in?" },
        options: [
          { id: "Ketua majelis perkara pidana besar", en: "Presiding judge in major criminal cases" },
          { id: "Hakim niaga yang dipercaya dunia usaha", en: "A commercial judge trusted by the business world" },
          { id: "Hakim agama yang menjaga keutuhan keluarga", en: "A religious court judge who protects families" },
          { id: "Hakim TUN yang mengawasi pemerintah", en: "An administrative judge who keeps government in check" },
        ],
      },
    ],
  },
  bakau: {
    tasks: [
      { id: "Mendengarkan cerita warga yang haknya dilanggar sampai tuntas.", en: "Listening fully to someone whose rights were violated." },
      { id: "Mendampingi orang yang tidak mampu membayar pengacara.", en: "Assisting people who can't afford a lawyer." },
      { id: "Memberi penyuluhan hukum di kampung atau tempat kerja.", en: "Teaching people about their legal rights in a village or workplace." },
      { id: "Mengumpulkan warga untuk memperjuangkan masalah yang sama.", en: "Bringing residents together to fight for the same cause." },
      { id: "Menulis siaran pers supaya sebuah kasus diperhatikan publik.", en: "Writing a press release so a case gets public attention." },
      { id: "Bertemu pejabat untuk mendesak perubahan kebijakan yang merugikan warga.", en: "Meeting officials to push for changes to policies that hurt people." },
      { id: "Menginap di lokasi konflik untuk mencatat apa yang dialami warga.", en: "Staying at a conflict site to document what residents go through." },
      { id: "Menyusun laporan untuk lembaga yang mendanai programmu.", en: "Writing a report for the organization that funds your programme." },
    ],
    truths: [
      { id: "Gaji relatif kecil dan sering bergantung pada dana donor", en: "Pay is relatively low and often depends on donors" },
      { id: "Kasus bisa berjalan bertahun-tahun tanpa kemenangan", en: "Cases can go on for years without a win" },
      { id: "Kadang menghadapi intimidasi dari pihak yang kuat", en: "You sometimes face intimidation from powerful parties" },
    ],
    branches: [
      {
        name: { id: "Agraria & lingkungan", en: "Land & environment" },
        about: { id: "Mendampingi petani, masyarakat adat, dan warga terdampak pencemaran.", en: "Assisting farmers, indigenous communities and people affected by pollution." },
        nextStep: { id: "Pelajari hukum agraria dan lingkungan; ikut riset lapangan bersama LBH atau WALHI.", en: "Study agrarian and environmental law; join field research with a legal aid institute or WALHI." },
      },
      {
        name: { id: "Perempuan & anak", en: "Women & children" },
        about: { id: "Kekerasan seksual, KDRT, perdagangan orang, dan hak anak.", en: "Sexual violence, domestic abuse, human trafficking and children's rights." },
        nextStep: { id: "Pelajari UU TPKS dan UU Perlindungan Anak; ikut pelatihan pendampingan korban.", en: "Study the Sexual Violence Crimes Law and the Child Protection Law; join training on assisting survivors." },
      },
      {
        name: { id: "Perburuhan", en: "Labour" },
        about: { id: "PHK sepihak, upah, keselamatan kerja, dan serikat pekerja.", en: "Unfair dismissal, wages, work safety and unions." },
        nextStep: { id: "Dalami hukum ketenagakerjaan; amati sidang Pengadilan Hubungan Industrial.", en: "Study employment law in depth; observe Industrial Relations Court hearings." },
      },
      {
        name: { id: "Hak sipil & kebebasan berekspresi", en: "Civil rights & free expression" },
        about: { id: "Kriminalisasi, kebebasan berpendapat, dan hak atas peradilan yang adil.", en: "Criminalization, freedom of speech and the right to a fair trial." },
        nextStep: { id: "Pelajari hukum HAM dan UU ITE; ikut kegiatan pemantauan peradilan.", en: "Study human rights law and the Electronic Information and Transactions Law; join court monitoring." },
      },
    ],
    questions: [
      {
        prompt: { id: "Siapa yang paling ingin kamu dampingi?", en: "Who would you most like to assist?" },
        options: [
          { id: "Petani yang lahannya diklaim perusahaan sawit", en: "A farmer whose land is claimed by a palm oil company" },
          { id: "Ibu yang anaknya menjadi korban kekerasan di sekolah", en: "A mother whose child was abused at school" },
          { id: "Buruh yang di-PHK tanpa pesangon", en: "A worker dismissed without severance pay" },
          { id: "Mahasiswa yang dilaporkan polisi karena unggahan kritik", en: "A student reported to police over a critical post" },
        ],
      },
      {
        prompt: { id: "Penyuluhan di mana yang paling ingin kamu ikuti?", en: "Which outreach would you most like to join?" },
        options: [
          { id: "Desa yang sungainya tercemar limbah", en: "A village whose river is polluted by waste" },
          { id: "Sekolah yang ingin mencegah pernikahan anak", en: "A school that wants to prevent child marriage" },
          { id: "Kawasan industri dengan ribuan buruh kontrak", en: "An industrial area with thousands of contract workers" },
          { id: "Komunitas jurnalis warga", en: "A community of citizen journalists" },
        ],
      },
      {
        prompt: { id: "Kampanye mana yang paling ingin kamu pimpin?", en: "Which campaign would you most like to lead?" },
        options: [
          { id: "Menolak penggusuran hutan adat", en: "Opposing the clearing of an indigenous forest" },
          { id: "Mendorong perlindungan korban kekerasan seksual", en: "Pushing for protection of sexual violence survivors" },
          { id: "Menuntut upah layak", en: "Demanding a decent wage" },
          { id: "Membela kebebasan berpendapat di internet", en: "Defending free speech online" },
        ],
      },
      {
        prompt: { id: "Kasus mana yang paling mengusikmu?", en: "Which case would trouble you most?" },
        options: [
          { id: "Nelayan yang kehilangan laut karena reklamasi", en: "Fishers who lost the sea to land reclamation" },
          { id: "Remaja korban perdagangan orang", en: "A teenager who was trafficked" },
          { id: "Buruh yang tewas karena mesin pabrik tidak aman", en: "A worker killed by an unsafe factory machine" },
          { id: "Aktivis yang ditangkap tanpa surat perintah", en: "An activist arrested without a warrant" },
        ],
      },
      {
        prompt: { id: "Bidang mana yang paling ingin kamu perdalam?", en: "Which area would you most like to study further?" },
        options: [
          { id: "Hukum agraria dan lingkungan", en: "Agrarian and environmental law" },
          { id: "Pendampingan korban kekerasan", en: "Assisting survivors of violence" },
          { id: "Hukum ketenagakerjaan", en: "Employment law" },
          { id: "Hukum hak asasi manusia", en: "Human rights law" },
        ],
      },
    ],
  },
  mahoni: {
    tasks: [
      { id: "Memeriksa ratusan dokumen perusahaan yang akan dibeli klien.", en: "Reviewing hundreds of documents from a company your client wants to buy." },
      { id: "Merundingkan pasal perjanjian bernilai besar dengan pengacara pihak lain.", en: "Negotiating clauses in a high-value deal with the other side's lawyers." },
      { id: "Menulis pendapat hukum dalam bahasa Inggris untuk investor asing.", en: "Writing a legal opinion in English for a foreign investor." },
      { id: "Mengejar penandatanganan transaksi yang harus selesai malam ini.", en: "Pushing to close a transaction that must be signed tonight." },
      { id: "Merancang struktur transaksi supaya risikonya terbagi untuk semua pihak.", en: "Designing a deal structure that spreads the risk among all parties." },
      { id: "Mengerjakan transaksi beberapa klien besar sekaligus dalam satu tim.", en: "Working on deals for several large clients at once as part of a team." },
      { id: "Menyiapkan daftar syarat yang harus dipenuhi sebelum transaksi ditutup.", en: "Preparing the list of conditions to be met before a deal closes." },
      { id: "Mempresentasikan temuan risiko hukum kepada calon pembeli perusahaan.", en: "Presenting legal risk findings to a company's potential buyer." },
    ],
    truths: [
      { id: "Jam kerja panjang, sering sampai larut malam", en: "Long hours, often until late at night" },
      { id: "Tekanan tenggat waktu dan klien sangat tinggi", en: "Very high pressure from deadlines and clients" },
      { id: "Banyak membaca dokumen panjang berbahasa Inggris", en: "A lot of reading of long documents in English" },
    ],
    branches: [
      {
        name: { id: "Merger & akuisisi", en: "Mergers & acquisitions" },
        about: { id: "Pembelian, penggabungan, dan restrukturisasi perusahaan.", en: "Buying, merging and restructuring companies." },
        nextStep: { id: "Pelajari hukum perseroan dan ikut lomba legal due diligence.", en: "Study company law and join a legal due diligence competition." },
      },
      {
        name: { id: "Pasar modal", en: "Capital markets" },
        about: { id: "IPO, obligasi, dan kepatuhan perusahaan terbuka.", en: "IPOs, bonds and listed-company compliance." },
        nextStep: { id: "Pelajari UU Pasar Modal dan aturan OJK; ikuti sekolah pasar modal BEI.", en: "Study the Capital Markets Law and OJK rules; join the Indonesia Stock Exchange's capital market school." },
      },
      {
        name: { id: "Perbankan & pembiayaan", en: "Banking & finance" },
        about: { id: "Perjanjian kredit, pinjaman sindikasi, dan jaminan.", en: "Credit agreements, syndicated loans and security." },
        nextStep: { id: "Dalami hukum perbankan dan jaminan; latih membaca perjanjian kredit berbahasa Inggris.", en: "Study banking and security law in depth; practise reading credit agreements in English." },
      },
      {
        name: { id: "Energi, SDA & infrastruktur", en: "Energy, resources & infrastructure" },
        about: { id: "Proyek listrik, tambang, migas, dan jalan tol.", en: "Power, mining, oil and gas, and toll road projects." },
        nextStep: { id: "Pelajari hukum energi, pertambangan, dan kerja sama pemerintah dengan badan usaha (KPBU).", en: "Study energy and mining law and public-private partnerships (KPBU)." },
      },
    ],
    questions: [
      {
        prompt: { id: "Tim mana yang paling ingin kamu masuki?", en: "Which team would you most like to join?" },
        options: [
          { id: "Tim yang menangani akuisisi perusahaan rintisan", en: "The team handling a start-up acquisition" },
          { id: "Tim yang menyiapkan IPO perusahaan ritel", en: "The team preparing a retail company's IPO" },
          { id: "Tim yang menyusun pinjaman sindikasi bank", en: "The team drafting a syndicated bank loan" },
          { id: "Tim proyek pembangkit listrik tenaga surya", en: "The solar power plant project team" },
        ],
      },
      {
        prompt: { id: "Dokumen mana yang paling ingin kamu tinjau?", en: "Which document would you most like to review?" },
        options: [
          { id: "Perjanjian jual beli saham", en: "A share purchase agreement" },
          { id: "Prospektus penawaran umum", en: "A public offering prospectus" },
          { id: "Perjanjian kredit dan jaminan", en: "A credit and security agreement" },
          { id: "Perjanjian jual beli listrik dengan PLN", en: "A power purchase agreement with PLN" },
        ],
      },
      {
        prompt: { id: "Bagian pemeriksaan hukum mana yang paling ingin kamu kerjakan?", en: "Which part of due diligence would you most like to do?" },
        options: [
          { id: "Mengecek izin dan kontrak perusahaan target", en: "Checking the target company's permits and contracts" },
          { id: "Memastikan keterbukaan informasi sesuai aturan OJK", en: "Making sure disclosures follow OJK rules" },
          { id: "Menilai risiko gagal bayar calon debitur", en: "Assessing the risk that a borrower defaults" },
          { id: "Memeriksa izin lingkungan dan konsesi lahan", en: "Checking environmental permits and land concessions" },
        ],
      },
      {
        prompt: { id: "Rapat dengan klien mana yang paling ingin kamu ikuti?", en: "Which client meeting would you most like to join?" },
        options: [
          { id: "Investor Jepang yang ingin membeli pabrik lokal", en: "A Japanese investor who wants to buy a local factory" },
          { id: "Perusahaan yang ingin menerbitkan obligasi", en: "A company that wants to issue bonds" },
          { id: "Bank asing yang ingin membiayai jalan tol", en: "A foreign bank that wants to finance a toll road" },
          { id: "Perusahaan tambang yang ingin membangun smelter", en: "A mining company that wants to build a smelter" },
        ],
      },
      {
        prompt: { id: "Keberhasilan mana yang paling ingin kamu capai?", en: "Which success would you most like to achieve?" },
        options: [
          { id: "Merger terbesar tahun ini", en: "The biggest merger of the year" },
          { id: "IPO dengan permintaan tertinggi", en: "The IPO with the highest demand" },
          { id: "Pembiayaan proyek bernilai triliunan", en: "Financing for a project worth trillions of rupiah" },
          { id: "Proyek energi terbarukan pertama di provinsimu", en: "The first renewable energy project in your province" },
        ],
      },
    ],
  },
  mangga: {
    tasks: [
      { id: "Menjelaskan ke tim penjualan kenapa satu pasal kontrak harus diubah.", en: "Explaining to the sales team why a contract clause has to change." },
      { id: "Menjawab pertanyaan hukum singkat dari berbagai divisi sepanjang hari.", en: "Answering quick legal questions from different divisions all day." },
      { id: "Ikut rapat peluncuran produk dan menunjukkan risiko hukumnya.", en: "Joining a product launch meeting and pointing out the legal risks." },
      { id: "Mencari jalan supaya rencana bisnis tetap jalan tanpa melanggar aturan.", en: "Finding a way for a business plan to go ahead without breaking the rules." },
      { id: "Membuat panduan sederhana supaya karyawan tidak salah menandatangani kontrak.", en: "Writing a simple guide so staff don't sign the wrong contracts." },
      { id: "Mendampingi satu perusahaan yang sama selama bertahun-tahun.", en: "Supporting the same company for many years." },
      { id: "Memilih dan mengarahkan kantor hukum luar untuk membantu perusahaanmu.", en: "Choosing and directing an outside law firm to help your company." },
      { id: "Memberi tahu direktur bahwa idenya terlalu berisiko, lalu menawarkan pilihan lain.", en: "Telling a director their idea is too risky, then offering another option." },
    ],
    truths: [
      { id: "Sering ditekan target bisnis untuk cepat menyetujui", en: "Often pressured by business targets to approve things quickly" },
      { id: "Pekerjaan bisa terasa berulang", en: "The work can feel repetitive" },
      { id: "Harus memahami bisnis, bukan hanya hukum", en: "You must understand the business, not just the law" },
    ],
    branches: [
      {
        name: { id: "Kontrak & komersial", en: "Contracts & commercial" },
        about: { id: "Menyusun dan meninjau kontrak dengan pemasok, distributor, dan mitra.", en: "Drafting and reviewing contracts with suppliers, distributors and partners." },
        nextStep: { id: "Latih legal drafting kontrak dan negosiasi komersial.", en: "Practise contract drafting and commercial negotiation." },
      },
      {
        name: { id: "Ketenagakerjaan", en: "Employment" },
        about: { id: "Peraturan perusahaan, hubungan industrial, dan perselisihan karyawan.", en: "Company regulations, industrial relations and employee disputes." },
        nextStep: { id: "Dalami hukum ketenagakerjaan dan magang di divisi HR atau legal.", en: "Study employment law in depth and intern in an HR or legal division." },
      },
      {
        name: { id: "Regulasi & perizinan", en: "Regulation & licensing" },
        about: { id: "Izin usaha, izin edar, sertifikasi halal, dan kepatuhan.", en: "Business licences, product permits, halal certification and compliance." },
        nextStep: { id: "Pelajari perizinan berusaha berbasis risiko (OSS) dan aturan sektor industri.", en: "Study risk-based business licensing (OSS) and sector rules." },
      },
      {
        name: { id: "Sengketa korporasi", en: "Corporate disputes" },
        about: { id: "Menangani somasi, gugatan, dan koordinasi dengan kuasa hukum eksternal.", en: "Handling demand letters, lawsuits and outside counsel." },
        nextStep: { id: "Perkuat hukum acara perdata dan alternatif penyelesaian sengketa.", en: "Strengthen your civil procedure and alternative dispute resolution." },
      },
    ],
    questions: [
      {
        prompt: { id: "Pekerjaan mana yang paling ingin kamu ambil?", en: "Which piece of work would you most like to take?" },
        options: [
          { id: "Meninjau kontrak dengan pemasok gula", en: "Reviewing a contract with a sugar supplier" },
          { id: "Menyusun peraturan perusahaan yang baru", en: "Drafting new company regulations" },
          { id: "Mengurus izin edar produk minuman baru", en: "Obtaining a permit for a new drink product" },
          { id: "Menyiapkan jawaban atas gugatan konsumen", en: "Preparing a response to a consumer lawsuit" },
        ],
      },
      {
        prompt: { id: "Permintaan mana yang paling ingin kamu jawab lebih dulu?", en: "Which request would you most like to answer first?" },
        options: [
          { id: "Tim pemasaran minta kontrak influencer dicek", en: "Marketing wants an influencer contract checked" },
          { id: "HR bertanya soal karyawan yang sering mangkir", en: "HR asks about an employee who is often absent" },
          { id: "Tim produksi bertanya soal aturan label halal", en: "Production asks about halal label rules" },
          { id: "Direksi menerima somasi dari distributor", en: "The board received a demand letter from a distributor" },
        ],
      },
      {
        prompt: { id: "Proyek mana yang paling ingin kamu ikuti?", en: "Which project would you most like to join?" },
        options: [
          { id: "Membuat templat kontrak standar perusahaan", en: "Creating the company's standard contract templates" },
          { id: "Negosiasi perjanjian kerja bersama dengan serikat", en: "Negotiating a collective agreement with the union" },
          { id: "Memetakan aturan baru yang berdampak ke bisnis", en: "Mapping new rules that affect the business" },
          { id: "Koordinasi dengan kuasa hukum eksternal", en: "Coordinating with outside counsel" },
        ],
      },
      {
        prompt: { id: "Pelatihan mana yang paling ingin kamu ikuti?", en: "Which training would you most like to take?" },
        options: [
          { id: "Negosiasi kontrak komersial", en: "Commercial contract negotiation" },
          { id: "Hukum ketenagakerjaan terbaru", en: "The latest employment law" },
          { id: "Kepatuhan dan perizinan berusaha", en: "Compliance and business licensing" },
          { id: "Strategi penyelesaian sengketa", en: "Dispute resolution strategy" },
        ],
      },
      {
        prompt: { id: "Di perusahaan, kamu ingin dikenal sebagai apa?", en: "What would you want to be known as in a company?" },
        options: [
          { id: "Penjaga setiap kesepakatan bisnis", en: "The guardian of every business deal" },
          { id: "Penengah antara perusahaan dan karyawan", en: "The bridge between company and employees" },
          { id: "Penerjemah aturan pemerintah untuk tim bisnis", en: "The one who translates government rules for the business" },
          { id: "Andalan saat perusahaan digugat", en: "The one to call when the company is sued" },
        ],
      },
    ],
  },
  cemara: {
    tasks: [
      { id: "Mencocokkan identitas dan sertifikat para pihak sebelum akta ditandatangani.", en: "Matching the parties' identities and certificates before a deed is signed." },
      { id: "Membacakan isi akta di depan para pihak sampai semuanya paham.", en: "Reading a deed aloud to the parties until everyone understands it." },
      { id: "Memeriksa ejaan nama, angka, dan batas tanah sampai tidak ada yang salah.", en: "Checking names, figures and land boundaries until nothing is wrong." },
      { id: "Menolak membuat akta karena dokumennya belum lengkap.", en: "Refusing to make a deed because the documents are incomplete." },
      { id: "Menjelaskan akibat hukum ke pasangan yang akan membeli rumah.", en: "Explaining the legal consequences to a couple buying a house." },
      { id: "Menyimpan dan merawat arsip akta asli selama puluhan tahun.", en: "Keeping and caring for original deeds for decades." },
      { id: "Menjadi pihak netral yang mencatat kesepakatan dua pihak.", en: "Being the neutral person who records an agreement between two sides." },
      { id: "Mengelola kantor sendiri bersama staf dan jadwal klien harian.", en: "Running your own office with staff and a daily client schedule." },
    ],
    truths: [
      { id: "Butuh S2 Kenotariatan dan magang bertahun-tahun", en: "You need a Master's in Notarial Law and years of apprenticeship" },
      { id: "Formasi notaris di kota besar terbatas", en: "Notary positions in big cities are limited" },
      { id: "Satu kesalahan kecil di akta bisa berujung gugatan", en: "One small mistake in a deed can end in a lawsuit" },
    ],
    branches: [
      {
        name: { id: "Akta badan usaha", en: "Business entity deeds" },
        about: { id: "Pendirian dan perubahan PT, CV, koperasi, dan yayasan.", en: "Setting up and amending companies, partnerships, cooperatives and foundations." },
        nextStep: { id: "Pelajari hukum perseroan dan sistem AHU Online.", en: "Study company law and the AHU Online system." },
      },
      {
        name: { id: "Pertanahan (PPAT)", en: "Land (PPAT)" },
        about: { id: "Akta jual beli, hibah, dan peralihan hak atas tanah.", en: "Deeds of sale, gift and transfer of land rights." },
        nextStep: { id: "Dalami hukum agraria dan pendaftaran tanah; kenali ujian PPAT dari Kementerian ATR/BPN.", en: "Study agrarian law and land registration; learn about the PPAT exam from the Ministry of ATR/BPN." },
      },
      {
        name: { id: "Waris & wasiat", en: "Inheritance & wills" },
        about: { id: "Surat wasiat, keterangan waris, dan pembagian harta.", en: "Wills, inheritance certificates and division of property." },
        nextStep: { id: "Pelajari hukum waris perdata, Islam, dan adat.", en: "Study civil, Islamic and customary inheritance law." },
      },
      {
        name: { id: "Kredit & jaminan", en: "Credit & security" },
        about: { id: "Akta perjanjian kredit, hak tanggungan, dan fidusia.", en: "Deeds for credit agreements, mortgages and fiduciary security." },
        nextStep: { id: "Pelajari hukum jaminan dan perbankan.", en: "Study security and banking law." },
      },
    ],
    questions: [
      {
        prompt: { id: "Klien mana yang paling ingin kamu dampingi?", en: "Which client would you most like to assist?" },
        options: [
          { id: "Tiga sahabat yang ingin mendirikan PT", en: "Three friends who want to set up a company" },
          { id: "Sepasang guru yang membeli rumah pertama", en: "A couple of teachers buying their first home" },
          { id: "Keluarga besar yang membagi warisan", en: "An extended family dividing an inheritance" },
          { id: "Pemilik UMKM yang menandatangani kredit bank", en: "A small business owner signing a bank loan" },
        ],
      },
      {
        prompt: { id: "Akta mana yang paling ingin kamu siapkan?", en: "Which deed would you most like to prepare?" },
        options: [
          { id: "Anggaran dasar koperasi", en: "A cooperative's articles of association" },
          { id: "Akta jual beli tanah", en: "A deed of sale for land" },
          { id: "Surat wasiat", en: "A will" },
          { id: "Akta pemberian hak tanggungan", en: "A deed granting a mortgage" },
        ],
      },
      {
        prompt: { id: "Pengecekan mana yang paling ingin kamu lakukan?", en: "Which check would you most like to do?" },
        options: [
          { id: "Mengecek ketersediaan nama PT di sistem AHU", en: "Checking whether a company name is available in AHU" },
          { id: "Mengecek keaslian sertifikat tanah di BPN", en: "Checking a land certificate's authenticity with BPN" },
          { id: "Menelusuri silsilah para ahli waris", en: "Tracing the family tree of the heirs" },
          { id: "Mencocokkan nilai jaminan dengan plafon kredit", en: "Matching the security value to the loan limit" },
        ],
      },
      {
        prompt: { id: "Klien seperti apa yang paling kamu nikmati?", en: "What kind of client would you enjoy most?" },
        options: [
          { id: "Pengusaha muda yang penuh semangat", en: "A young, enthusiastic entrepreneur" },
          { id: "Keluarga yang membeli tanah impian", en: "A family buying their dream land" },
          { id: "Orang tua yang ingin hartanya adil bagi anak-anak", en: "Parents who want to be fair to their children" },
          { id: "Bank yang butuh akta cepat dan rapi", en: "A bank that needs deeds quickly and neatly" },
        ],
      },
      {
        prompt: { id: "Dalam urusan apa kamu ingin jadi rujukan notaris lain?", en: "What would you want other notaries to refer clients to you for?" },
        options: [
          { id: "Struktur badan usaha", en: "Business entity structures" },
          { id: "Hukum pertanahan", en: "Land law" },
          { id: "Hukum waris", en: "Inheritance law" },
          { id: "Hukum jaminan", en: "Security law" },
        ],
      },
    ],
  },
  pinus: {
    tasks: [
      { id: "Menyusun rumusan pasal supaya tidak bisa ditafsirkan dua arah.", en: "Wording an article so it can't be read two ways." },
      { id: "Membandingkan aturan daerah atau negara lain sebelum menulis rancangan.", en: "Comparing rules from other regions or countries before writing a draft." },
      { id: "Mencatat masukan dari banyak instansi dan memasukkannya ke rancangan.", en: "Collecting input from many agencies and working it into a draft." },
      { id: "Merevisi rancangan yang sama belasan kali sampai semua pihak setuju.", en: "Revising the same draft a dozen times until everyone agrees." },
      { id: "Memeriksa apakah rancangan bertentangan dengan undang-undang di atasnya.", en: "Checking whether a draft conflicts with a higher law." },
      { id: "Menulis kajian tentang kenapa sebuah aturan baru dibutuhkan.", en: "Writing a study on why a new rule is needed." },
      { id: "Menerjemahkan keinginan politisi menjadi bahasa peraturan.", en: "Turning what politicians want into the language of regulation." },
      { id: "Memperkirakan dampak sebuah aturan bagi masyarakat sebelum disahkan.", en: "Estimating how a rule will affect people before it is passed." },
    ],
    truths: [
      { id: "Prosesnya panjang; satu aturan bisa butuh bertahun-tahun", en: "The process is long; one rule can take years" },
      { id: "Namamu jarang dikenal publik", en: "The public will rarely know your name" },
      { id: "Pekerjaan sangat rinci dan penuh revisi", en: "The work is very detailed and full of revisions" },
    ],
    branches: [
      {
        name: { id: "Peraturan daerah", en: "Regional regulations" },
        about: { id: "Merancang perda dan peraturan kepala daerah.", en: "Drafting regional regulations and regulations of regional heads." },
        nextStep: { id: "Magang di biro hukum pemda atau DPRD; pelajari perda-perda inovatif.", en: "Intern at a local government legal bureau or regional council; study innovative regional regulations." },
      },
      {
        name: { id: "Legislasi nasional", en: "National legislation" },
        about: { id: "Naskah akademik dan RUU bersama DPR atau pemerintah pusat.", en: "Academic papers and bills with parliament or the central government." },
        nextStep: { id: "Pelajari tahapan pembentukan UU; ikuti rapat DPR yang terbuka untuk umum.", en: "Study how laws are made; attend parliamentary meetings open to the public." },
      },
      {
        name: { id: "Peraturan teknis kementerian", en: "Ministry technical rules" },
        about: { id: "Peraturan menteri dan peraturan lembaga di sektor tertentu.", en: "Ministerial and agency regulations in a specific sector." },
        nextStep: { id: "Pilih satu sektor (kesehatan, energi, pendidikan) dan pelajari aturannya.", en: "Pick one sector (health, energy, education) and study its rules." },
      },
      {
        name: { id: "Harmonisasi & evaluasi", en: "Harmonization & evaluation" },
        about: { id: "Menyelaraskan dan mengevaluasi peraturan agar tidak tumpang tindih.", en: "Aligning and evaluating regulations so they don't overlap." },
        nextStep: { id: "Biasakan membandingkan peraturan dan membaca putusan uji materi.", en: "Get used to comparing regulations and reading judicial review decisions." },
      },
    ],
    questions: [
      {
        prompt: { id: "Di mana kamu paling ingin bekerja?", en: "Where would you most like to work?" },
        options: [
          { id: "Biro hukum pemerintah provinsi", en: "A provincial government legal bureau" },
          { id: "Badan Keahlian DPR", en: "Parliament's Expertise Body" },
          { id: "Biro hukum Kementerian Kesehatan", en: "The Ministry of Health's legal bureau" },
          { id: "Direktorat harmonisasi peraturan", en: "The directorate for harmonizing regulations" },
        ],
      },
      {
        prompt: { id: "Tugas mana yang paling ingin kamu kerjakan?", en: "Which task would you most like to do?" },
        options: [
          { id: "Merancang perda pengelolaan sampah", en: "Drafting a regional regulation on waste management" },
          { id: "Menyusun naskah akademik sebuah RUU", en: "Preparing the academic paper for a bill" },
          { id: "Menyusun peraturan menteri tentang standar rumah sakit", en: "Drafting a ministerial regulation on hospital standards" },
          { id: "Mencari pasal yang bertentangan antarperaturan", en: "Finding articles that conflict across regulations" },
        ],
      },
      {
        prompt: { id: "Rapat mana yang paling ingin kamu ikuti?", en: "Which meeting would you most like to join?" },
        options: [
          { id: "Rapat dengar pendapat dengan warga kota", en: "A public hearing with city residents" },
          { id: "Rapat panitia kerja DPR", en: "A parliamentary working committee meeting" },
          { id: "Rapat teknis dengan para ahli kesehatan", en: "A technical meeting with health experts" },
          { id: "Rapat lintas kementerian menyelaraskan aturan", en: "A cross-ministry meeting to align rules" },
        ],
      },
      {
        prompt: { id: "Hasil kerja mana yang paling memuaskan bagimu?", en: "Which result would satisfy you most?" },
        options: [
          { id: "Melihat aturanmu dipakai di kotamu sendiri", en: "Seeing your rule used in your own city" },
          { id: "Ikut tercatat dalam lahirnya sebuah UU", en: "Being part of the birth of a new law" },
          { id: "Aturanmu menyelesaikan masalah teknis yang rumit", en: "Your rule solves a complicated technical problem" },
          { id: "Aturan yang tumpang tindih menjadi rapi", en: "Overlapping rules become tidy" },
        ],
      },
      {
        prompt: { id: "Bacaan mana yang paling betah kamu baca?", en: "Which would you happily keep reading?" },
        options: [
          { id: "Perda-perda inovatif dari daerah lain", en: "Innovative regional regulations from other areas" },
          { id: "Risalah sidang pembahasan UU", en: "Minutes of debates on bills" },
          { id: "Standar teknis internasional", en: "International technical standards" },
          { id: "Database peraturan dan putusan uji materi", en: "Regulation databases and judicial review decisions" },
        ],
      },
    ],
  },
  kenari: {
    tasks: [
      { id: "Membaca puluhan artikel ilmiah untuk menjawab satu pertanyaan.", en: "Reading dozens of papers to answer one question." },
      { id: "Menulis artikel jurnal dan memperbaikinya setelah dikritik penilai.", en: "Writing a journal article and revising it after reviewers criticise it." },
      { id: "Menjelaskan konsep sulit di depan kelas sampai mahasiswa paham.", en: "Explaining a hard concept to a class until students get it." },
      { id: "Membimbing mahasiswa menyusun skripsi.", en: "Supervising students as they write their theses." },
      { id: "Merancang penelitian yang hasilnya baru terlihat tahun depan.", en: "Designing research whose results will only show next year." },
      { id: "Mempertahankan pendapatmu dalam seminar bersama peneliti lain.", en: "Defending your view in a seminar with other researchers." },
      { id: "Menulis proposal supaya risetmu mendapat dana.", en: "Writing a proposal to get your research funded." },
      { id: "Mempertanyakan apakah teori hukum yang sudah mapan masih benar.", en: "Questioning whether an established legal theory still holds." },
    ],
    truths: [
      { id: "Butuh minimal S2, sebaiknya sampai S3", en: "You need at least a Master's, ideally a doctorate" },
      { id: "Wajib terus menghasilkan publikasi ilmiah", en: "You must keep producing academic publications" },
      { id: "Penghasilan awal dosen relatif kecil", en: "A lecturer's starting pay is relatively low" },
    ],
    branches: [
      {
        name: { id: "Teori & filsafat hukum", en: "Legal theory & philosophy" },
        about: { id: "Pertanyaan mendasar tentang hukum, keadilan, dan moral.", en: "Basic questions about law, justice and morality." },
        nextStep: { id: "Baca karya-karya klasik filsafat hukum dan ikut kelompok diskusi.", en: "Read the classics of legal philosophy and join a discussion group." },
      },
      {
        name: { id: "Hukum tata negara", en: "Constitutional law" },
        about: { id: "Konstitusi, lembaga negara, dan pemilu.", en: "The constitution, state institutions and elections." },
        nextStep: { id: "Biasakan membedah putusan MK dan menulis opini ketatanegaraan.", en: "Get used to analysing Constitutional Court rulings and writing opinion pieces." },
      },
      {
        name: { id: "Hukum bisnis & ekonomi", en: "Business & economic law" },
        about: { id: "Regulasi pasar, investasi, dan ekonomi digital.", en: "Regulation of markets, investment and the digital economy." },
        nextStep: { id: "Gabungkan hukum dengan dasar ekonomi; ikut riset kebijakan ekonomi.", en: "Combine law with basic economics; join economic policy research." },
      },
      {
        name: { id: "Sosio-legal (riset lapangan)", en: "Socio-legal (field research)" },
        about: { id: "Bagaimana hukum benar-benar bekerja di masyarakat.", en: "How law really works in society." },
        nextStep: { id: "Pelajari metode wawancara dan observasi; ikut riset lapangan dosen.", en: "Learn interview and observation methods; join a lecturer's field research." },
      },
    ],
    questions: [
      {
        prompt: { id: "Topik mana yang paling ingin kamu teliti?", en: "Which topic would you most like to research?" },
        options: [
          { id: "Apakah hukum harus selalu adil?", en: "Must law always be just?" },
          { id: "Batas kewenangan presiden dan DPR", en: "The limits of presidential and parliamentary power" },
          { id: "Perlindungan investor di pasar modal", en: "Investor protection in the capital market" },
          { id: "Cara warga desa menyelesaikan sengketa tanpa pengadilan", en: "How villagers settle disputes without courts" },
        ],
      },
      {
        prompt: { id: "Seminar mana yang paling ingin kamu ikuti?", en: "Which seminar would you most like to attend?" },
        options: [
          { id: "Diskusi pemikiran para filsuf hukum", en: "A discussion of legal philosophers' ideas" },
          { id: "Bedah putusan MK terbaru", en: "An analysis of the latest Constitutional Court ruling" },
          { id: "Regulasi ekonomi digital", en: "Regulation of the digital economy" },
          { id: "Paparan hasil riset lapangan di desa pesisir", en: "Findings from field research in a coastal village" },
        ],
      },
      {
        prompt: { id: "Cara meneliti mana yang paling kamu nikmati?", en: "Which research method would you enjoy most?" },
        options: [
          { id: "Menelaah pemikiran para filsuf", en: "Studying the ideas of philosophers" },
          { id: "Membandingkan konstitusi berbagai negara", en: "Comparing the constitutions of different countries" },
          { id: "Menganalisis data perusahaan dan putusan bisnis", en: "Analysing company data and business rulings" },
          { id: "Wawancara dan observasi langsung", en: "Direct interviews and observation" },
        ],
      },
      {
        prompt: { id: "Opini tentang apa yang paling ingin kamu tulis?", en: "What would you most like to write an opinion piece about?" },
        options: [
          { id: "Tentang makna keadilan", en: "The meaning of justice" },
          { id: "Tentang amandemen konstitusi", en: "Constitutional amendments" },
          { id: "Tentang aturan investasi", en: "Investment rules" },
          { id: "Tentang hukum adat yang masih hidup", en: "Customary law that is still alive" },
        ],
      },
      {
        prompt: { id: "Buku mana yang paling ingin kamu tulis?", en: "Which book would you most like to write?" },
        options: [
          { id: "Filsafat Hukum untuk Pemula", en: "Legal Philosophy for Beginners" },
          { id: "Sejarah Ketatanegaraan Indonesia", en: "A Constitutional History of Indonesia" },
          { id: "Hukum Bisnis di Era Digital", en: "Business Law in the Digital Age" },
          { id: "Hukum yang Hidup di Masyarakat", en: "The Law That Lives in Society" },
        ],
      },
    ],
  },
  kayu_manis: {
    tasks: [
      { id: "Memeriksa tempat kejadian dan mengumpulkan barang bukti.", en: "Examining a scene and collecting evidence." },
      { id: "Menanyai orang yang kamu curigai berbohong.", en: "Questioning someone you suspect is lying." },
      { id: "Menyusun urutan kejadian dari potongan informasi yang belum lengkap.", en: "Piecing together a timeline from incomplete information." },
      { id: "Mengamati atau membuntuti seseorang berjam-jam untuk memastikan dugaan.", en: "Watching or following someone for hours to confirm a suspicion." },
      { id: "Meminta izin penggeledahan dan memimpin tim saat menjalankannya.", en: "Requesting a search warrant and leading the team that carries it out." },
      { id: "Turun ke lapangan malam hari karena ada petunjuk baru.", en: "Heading out at night because a new lead came in." },
      { id: "Menulis berita acara pemeriksaan kata demi kata.", en: "Writing a word-for-word record of an interview." },
      { id: "Mencocokkan rekaman, catatan telepon, dan kesaksian untuk menemukan pelaku.", en: "Matching footage, phone records and testimony to find the culprit." },
    ],
    truths: [
      { id: "Jam kerja tidak menentu; bisa dipanggil tengah malam", en: "Irregular hours; you can be called in the middle of the night" },
      { id: "Ada risiko keselamatan saat bertugas di lapangan", en: "There are safety risks when working in the field" },
      { id: "Seleksi masuk sangat ketat, termasuk tes fisik untuk jalur Polri", en: "Entry selection is very strict, including physical tests for the police route" },
    ],
    branches: [
      {
        name: { id: "Reserse umum (Polri)", en: "General detective (Police)" },
        about: { id: "Kejahatan konvensional seperti pencurian, perampokan, dan pembunuhan.", en: "Conventional crime such as theft, robbery and murder." },
        nextStep: { id: "Pelajari hukum acara pidana dan cari tahu seleksi perwira Polri.", en: "Study criminal procedure and find out about police officer selection." },
      },
      {
        name: { id: "Kejahatan siber", en: "Cybercrime" },
        about: { id: "Penipuan daring, peretasan, dan kejahatan berbasis teknologi.", en: "Online fraud, hacking and technology-based crime." },
        nextStep: { id: "Pelajari UU ITE dan dasar forensik digital.", en: "Study the Electronic Information and Transactions Law and basic digital forensics." },
      },
      {
        name: { id: "Korupsi (KPK)", en: "Corruption (KPK)" },
        about: { id: "Penyelidikan dan penyidikan tindak pidana korupsi.", en: "Inquiry into and investigation of corruption." },
        nextStep: { id: "Pelajari UU Tipikor dan analisis transaksi keuangan.", en: "Study the Anti-Corruption Law and financial transaction analysis." },
      },
      {
        name: { id: "Penyidik PNS (PPNS)", en: "Civil servant investigator (PPNS)" },
        about: { id: "Penyidikan di bidang pajak, bea cukai, kehutanan, atau lingkungan.", en: "Investigations in tax, customs, forestry or the environment." },
        nextStep: { id: "Pilih satu sektor dan pantau formasi CPNS kementeriannya.", en: "Pick one sector and watch for its ministry's civil service openings." },
      },
    ],
    questions: [
      {
        prompt: { id: "Di mana kamu paling ingin bekerja?", en: "Where would you most like to work?" },
        options: [
          { id: "Unit reserse kriminal umum", en: "A general crimes detective unit" },
          { id: "Laboratorium forensik digital", en: "A digital forensics laboratory" },
          { id: "Gedung Merah Putih KPK", en: "The KPK headquarters" },
          { id: "Pos penyidik bea cukai di pelabuhan", en: "A customs investigation post at a port" },
        ],
      },
      {
        prompt: { id: "Kasus mana yang paling ingin kamu pimpin penyidikannya?", en: "Which investigation would you most like to lead?" },
        options: [
          { id: "Perampokan toko emas", en: "A gold shop robbery" },
          { id: "Penipuan investasi lewat aplikasi", en: "Investment fraud through an app" },
          { id: "Suap pengadaan alat kesehatan", en: "Bribery in medical equipment procurement" },
          { id: "Penyelundupan satwa langka", en: "Smuggling of rare animals" },
        ],
      },
      {
        prompt: { id: "Bukti seperti apa yang paling ingin kamu telusuri?", en: "What kind of evidence would you most like to trace?" },
        options: [
          { id: "Rekaman CCTV dan saksi mata", en: "CCTV footage and eyewitnesses" },
          { id: "Jejak digital di server dan ponsel", en: "Digital traces on servers and phones" },
          { id: "Aliran dana dan percakapan rahasia", en: "Flows of money and secret conversations" },
          { id: "Dokumen impor yang dipalsukan", en: "Falsified import documents" },
        ],
      },
      {
        prompt: { id: "Pelatihan mana yang paling ingin kamu ikuti?", en: "Which training would you most like to take?" },
        options: [
          { id: "Olah tempat kejadian perkara", en: "Crime scene processing" },
          { id: "Forensik digital", en: "Digital forensics" },
          { id: "Analisis transaksi keuangan", en: "Financial transaction analysis" },
          { id: "Hukum kepabeanan dan lingkungan", en: "Customs and environmental law" },
        ],
      },
      {
        prompt: { id: "Pencapaian mana yang akan membuatmu paling bangga?", en: "Which achievement would make you proudest?" },
        options: [
          { id: "Menangkap pelaku kejahatan jalanan", en: "Catching a street criminal" },
          { id: "Membongkar jaringan peretas", en: "Taking down a hacker network" },
          { id: "Menangkap pejabat korup", en: "Catching a corrupt official" },
          { id: "Menyelamatkan hutan dari pembalakan liar", en: "Saving a forest from illegal logging" },
        ],
      },
    ],
  },
  kelapa: {
    tasks: [
      { id: "Merundingkan satu kalimat perjanjian dengan perwakilan negara lain.", en: "Negotiating a single sentence of a treaty with another country's representatives." },
      { id: "Menyusun posisi resmi Indonesia untuk sidang internasional.", en: "Preparing Indonesia's official position for an international meeting." },
      { id: "Menulis laporan tentang perkembangan politik di negara tempatmu bertugas.", en: "Writing a report on political developments in the country where you're posted." },
      { id: "Membangun hubungan baik dengan pejabat asing lewat pertemuan resmi.", en: "Building good relations with foreign officials at formal meetings." },
      { id: "Berpidato dalam bahasa asing di depan banyak delegasi.", en: "Giving a speech in a foreign language to many delegations." },
      { id: "Menafsirkan isi konvensi internasional untuk kementerian lain.", en: "Interpreting an international convention for another ministry." },
      { id: "Menyiapkan kunjungan resmi pejabat Indonesia ke luar negeri.", en: "Preparing an Indonesian official's visit abroad." },
      { id: "Menyesuaikan cara bicaramu dengan budaya negara lain.", en: "Adapting the way you speak to another country's culture." },
    ],
    truths: [
      { id: "Berpindah negara setiap 3–4 tahun", en: "You move to a new country every 3-4 years" },
      { id: "Jauh dari keluarga dan teman", en: "You are far from family and friends" },
      { id: "Harus menyuarakan posisi negara, meski berbeda dengan pendapat pribadi", en: "You must voice the state's position even when you disagree" },
    ],
    branches: [
      {
        name: { id: "Perjanjian internasional", en: "Treaties" },
        about: { id: "Merundingkan dan memeriksa perjanjian, termasuk batas wilayah.", en: "Negotiating and reviewing treaties, including on borders." },
        nextStep: { id: "Pelajari hukum perjanjian internasional dan hukum laut; ikut lomba Jessup.", en: "Study treaty law and the law of the sea; join the Jessup competition." },
      },
      {
        name: { id: "HAM & kemanusiaan", en: "Human rights & humanitarian affairs" },
        about: { id: "Diplomasi HAM, pengungsi, dan hukum humaniter.", en: "Human rights diplomacy, refugees and humanitarian law." },
        nextStep: { id: "Pelajari hukum HAM internasional; ikut model PBB atau organisasi kemanusiaan.", en: "Study international human rights law; join a Model UN or humanitarian organization." },
      },
      {
        name: { id: "Perdagangan & ekonomi", en: "Trade & economy" },
        about: { id: "Negosiasi dagang dan sengketa ekonomi internasional.", en: "Trade negotiations and international economic disputes." },
        nextStep: { id: "Pelajari hukum WTO dan ekonomi internasional.", en: "Study WTO law and international economic law." },
      },
      {
        name: { id: "Pelindungan WNI", en: "Protection of citizens abroad" },
        about: { id: "Mendampingi WNI bermasalah hukum di luar negeri.", en: "Assisting Indonesians with legal problems overseas." },
        nextStep: { id: "Pelajari hukum konsuler dan perlindungan pekerja migran.", en: "Study consular law and the protection of migrant workers." },
      },
    ],
    questions: [
      {
        prompt: { id: "Di direktorat mana kamu paling ingin bekerja?", en: "Which directorate would you most like to work in?" },
        options: [
          { id: "Direktorat perjanjian internasional", en: "Treaties" },
          { id: "Direktorat HAM dan kemanusiaan", en: "Human rights and humanitarian affairs" },
          { id: "Direktorat kerja sama ekonomi", en: "Economic cooperation" },
          { id: "Direktorat pelindungan WNI", en: "Protection of citizens abroad" },
        ],
      },
      {
        prompt: { id: "Tugas mana yang paling ingin kamu kerjakan?", en: "Which task would you most like to do?" },
        options: [
          { id: "Memeriksa draf perjanjian ekstradisi", en: "Reviewing a draft extradition treaty" },
          { id: "Menyiapkan posisi Indonesia di Dewan HAM PBB", en: "Preparing Indonesia's position at the UN Human Rights Council" },
          { id: "Menyusun bahan negosiasi perjanjian dagang", en: "Preparing negotiation material for a trade agreement" },
          { id: "Mendampingi keluarga WNI yang terancam hukuman mati", en: "Supporting the family of an Indonesian facing the death penalty" },
        ],
      },
      {
        prompt: { id: "Krisis mana yang paling ingin kamu bantu tangani?", en: "Which crisis would you most like to help handle?" },
        options: [
          { id: "Sengketa batas laut dengan negara tetangga", en: "A sea border dispute with a neighbouring country" },
          { id: "Pengungsi yang terdampar di perairan Indonesia", en: "Refugees stranded in Indonesian waters" },
          { id: "Negara mitra menaikkan tarif impor sawit", en: "A partner country raises tariffs on palm oil" },
          { id: "Ratusan pekerja migran terjebak konflik", en: "Hundreds of migrant workers trapped in a conflict" },
        ],
      },
      {
        prompt: { id: "Di mana kamu paling ingin berbicara?", en: "Where would you most like to speak?" },
        options: [
          { id: "Mahkamah Internasional", en: "The International Court of Justice" },
          { id: "Dewan HAM PBB di Jenewa", en: "The UN Human Rights Council in Geneva" },
          { id: "Konferensi Tingkat Menteri WTO", en: "A WTO Ministerial Conference" },
          { id: "KBRI yang ramai pengaduan WNI", en: "An embassy busy with citizens' complaints" },
        ],
      },
      {
        prompt: { id: "Keahlian mana yang paling ingin kamu bangun?", en: "Which expertise would you most like to build?" },
        options: [
          { id: "Hukum laut dan perjanjian", en: "Law of the sea and treaties" },
          { id: "Hukum humaniter dan HAM", en: "Humanitarian and human rights law" },
          { id: "Hukum perdagangan internasional", en: "International trade law" },
          { id: "Hukum konsuler dan pekerja migran", en: "Consular law and migrant workers" },
        ],
      },
    ],
  },
  ketapang: {
    tasks: [
      { id: "Membuat dua pihak yang saling marah mau duduk dan bicara.", en: "Getting two angry sides to sit down and talk." },
      { id: "Mencari kepentingan di balik tuntutan yang terdengar keras.", en: "Finding the real interest behind a harsh-sounding demand." },
      { id: "Mengusulkan jalan tengah yang bisa diterima kedua pihak.", en: "Suggesting a middle way both sides can accept." },
      { id: "Berbicara dengan tiap pihak secara terpisah dan menjaga rahasianya.", en: "Talking to each side separately and keeping what they say confidential." },
      { id: "Menenangkan ruangan saat pembicaraan mulai memanas.", en: "Calming the room when talks get heated." },
      { id: "Menahan diri untuk tidak memihak, walaupun satu pihak tampak benar.", en: "Holding back from taking sides even when one side seems right." },
      { id: "Merumuskan kesepakatan damai dengan kata-kata dari para pihak sendiri.", en: "Wording a settlement in the parties' own terms." },
      { id: "Membantu dua pihak tetap bisa bekerja sama setelah sengketa selesai.", en: "Helping two sides keep working together after a dispute ends." },
    ],
    truths: [
      { id: "Banyak sengketa gagal didamaikan", en: "Many disputes can't be settled" },
      { id: "Harus tetap netral walau bersimpati pada satu pihak", en: "You must stay neutral even when you sympathise with one side" },
      { id: "Butuh waktu lama untuk membangun reputasi", en: "It takes a long time to build a reputation" },
    ],
    branches: [
      {
        name: { id: "Mediasi pengadilan", en: "Court mediation" },
        about: { id: "Mendamaikan para pihak sebelum perkara diperiksa hakim.", en: "Reconciling the parties before a judge hears the case." },
        nextStep: { id: "Pelajari Perma tentang mediasi dan ikut pelatihan mediator bersertifikat.", en: "Study the Supreme Court's mediation regulation and take certified mediator training." },
      },
      {
        name: { id: "Arbitrase komersial", en: "Commercial arbitration" },
        about: { id: "Memutus sengketa bisnis di luar pengadilan, termasuk internasional.", en: "Deciding business disputes outside court, including international ones." },
        nextStep: { id: "Ikut kompetisi arbitrase seperti Vis Moot dan latih bahasa Inggris hukum.", en: "Join an arbitration competition such as the Vis Moot and practise legal English." },
      },
      {
        name: { id: "Sengketa komunitas & keluarga", en: "Community & family disputes" },
        about: { id: "Sengketa tanah, warisan, dan konflik di masyarakat.", en: "Disputes over land, inheritance and conflicts in the community." },
        nextStep: { id: "Latih komunikasi dengan tokoh masyarakat dan pelajari hukum adat.", en: "Practise communicating with community leaders and study customary law." },
      },
      {
        name: { id: "Sengketa konsumen", en: "Consumer disputes" },
        about: { id: "Menengahi konsumen dan pelaku usaha.", en: "Mediating between consumers and businesses." },
        nextStep: { id: "Pelajari UU Perlindungan Konsumen dan kenali BPSK.", en: "Study the Consumer Protection Law and get to know BPSK." },
      },
    ],
    questions: [
      {
        prompt: { id: "Di mana kamu paling ingin bekerja?", en: "Where would you most like to work?" },
        options: [
          { id: "Ruang mediasi di pengadilan negeri", en: "The mediation room at a district court" },
          { id: "Kantor lembaga arbitrase", en: "The office of an arbitration institution" },
          { id: "Balai desa saat ada sengketa batas tanah", en: "A village hall during a land boundary dispute" },
          { id: "Badan penyelesaian sengketa konsumen", en: "The consumer dispute settlement agency" },
        ],
      },
      {
        prompt: { id: "Sengketa mana yang paling ingin kamu tengahi?", en: "Which dispute would you most like to settle?" },
        options: [
          { id: "Dua tetangga yang saling gugat soal pagar", en: "Two neighbours suing each other over a fence" },
          { id: "Kontraktor asing melawan pemilik proyek", en: "A foreign contractor against a project owner" },
          { id: "Kakak-adik yang berebut rumah orang tua", en: "Siblings fighting over their parents' house" },
          { id: "Pembeli mobil cacat melawan dealer", en: "The buyer of a faulty car against the dealer" },
        ],
      },
      {
        prompt: { id: "Momen mana yang paling memuaskan bagimu?", en: "Which moment would satisfy you most?" },
        options: [
          { id: "Gugatan dicabut karena kedua pihak sepakat", en: "A lawsuit is withdrawn because both sides agree" },
          { id: "Putusan arbitrase diterima kedua pihak", en: "Both sides accept an arbitration award" },
          { id: "Keluarga kembali berbicara setelah lama bermusuhan", en: "A family talks again after years of hostility" },
          { id: "Konsumen mendapat ganti rugi tanpa ke pengadilan", en: "A consumer is compensated without going to court" },
        ],
      },
      {
        prompt: { id: "Keterampilan mana yang paling ingin kamu latih?", en: "Which skill would you most like to practise?" },
        options: [
          { id: "Teknik mediasi sesuai aturan Mahkamah Agung", en: "Mediation techniques under Supreme Court rules" },
          { id: "Hukum kontrak internasional", en: "International contract law" },
          { id: "Komunikasi dengan tokoh adat dan agama", en: "Communicating with customary and religious leaders" },
          { id: "Hukum perlindungan konsumen", en: "Consumer protection law" },
        ],
      },
      {
        prompt: { id: "Kamu ingin dikenal sebagai apa?", en: "What would you want to be known as?" },
        options: [
          { id: "Mediator yang menuntaskan perkara sebelum sidang", en: "The mediator who settles cases before trial" },
          { id: "Arbiter internasional", en: "An international arbitrator" },
          { id: "Juru damai kampung", en: "The village peacemaker" },
          { id: "Penengah tepercaya konsumen dan pelaku usaha", en: "The trusted go-between for consumers and businesses" },
        ],
      },
    ],
  },
  gaharu: {
    tasks: [
      { id: "Mengambil alih pengelolaan perusahaan yang baru dinyatakan pailit.", en: "Taking over management of a company just declared bankrupt." },
      { id: "Mendata mesin, gedung, dan rekening milik debitur satu per satu.", en: "Listing a debtor's machines, buildings and accounts one by one." },
      { id: "Memeriksa apakah tagihan yang diajukan kreditur benar jumlahnya.", en: "Checking whether the amounts creditors claim are correct." },
      { id: "Memimpin rapat dengan puluhan kreditur yang menuntut uangnya kembali.", en: "Leading a meeting with dozens of creditors demanding their money back." },
      { id: "Menghitung pembagian hasil penjualan aset sesuai urutan hak kreditur.", en: "Calculating how sale proceeds are shared according to creditors' priority." },
      { id: "Menelusuri aset yang dipindahkan sebelum perusahaan bangkrut.", en: "Tracing assets that were moved before a company went under." },
      { id: "Menilai apakah usaha yang terlilit utang masih bisa diselamatkan.", en: "Assessing whether a business deep in debt can still be saved." },
      { id: "Menjelaskan ke karyawan kapan dan berapa hak mereka akan dibayar.", en: "Explaining to employees when and how much they will be paid." },
    ],
    truths: [
      { id: "Sering menghadapi pihak yang marah dan kecewa", en: "You often face angry and disappointed people" },
      { id: "Satu perkara bisa berlangsung bertahun-tahun", en: "One case can last for years" },
      { id: "Harus nyaman membaca laporan keuangan", en: "You must be comfortable reading financial reports" },
    ],
    branches: [
      {
        name: { id: "Pemberesan pailit", en: "Bankruptcy settlement" },
        about: { id: "Mengurus dan menjual aset perusahaan pailit untuk membayar kreditur.", en: "Managing and selling a bankrupt company's assets to pay creditors." },
        nextStep: { id: "Pelajari UU Kepailitan dan PKPU serta proses lelang.", en: "Study the Bankruptcy Law and the auction process." },
      },
      {
        name: { id: "Restrukturisasi (PKPU)", en: "Restructuring (PKPU)" },
        about: { id: "Menyelamatkan perusahaan lewat rencana perdamaian utang.", en: "Saving a company through a debt settlement plan." },
        nextStep: { id: "Pelajari restrukturisasi utang dan dasar keuangan perusahaan.", en: "Study debt restructuring and the basics of corporate finance." },
      },
      {
        name: { id: "Penelusuran aset", en: "Asset tracing" },
        about: { id: "Melacak aset yang disembunyikan atau dialihkan debitur.", en: "Tracking assets a debtor has hidden or transferred." },
        nextStep: { id: "Pelajari dasar akuntansi forensik dan aturan anti pencucian uang.", en: "Study basic forensic accounting and anti-money-laundering rules." },
      },
      {
        name: { id: "Advisori kreditur", en: "Creditor advisory" },
        about: { id: "Mewakili bank dan kreditur dalam proses kepailitan.", en: "Representing banks and creditors in bankruptcy proceedings." },
        nextStep: { id: "Dalami hukum jaminan dan perbankan.", en: "Study security and banking law in depth." },
      },
    ],
    questions: [
      {
        prompt: { id: "Pekerjaan mana yang paling ingin kamu ambil?", en: "Which piece of work would you most like to take?" },
        options: [
          { id: "Menjelaskan pembagian hasil lelang secara adil", en: "Listing the assets of a factory that just went bankrupt" },
          { id: "Menyiapkan rapat rencana perdamaian PKPU", en: "Preparing a meeting on a debt settlement plan" },
          { id: "Melacak properti yang dialihkan debitur sebelum pailit", en: "Tracing property moved before the bankruptcy" },
          { id: "Mewakili bank yang piutangnya macet", en: "Representing a bank whose loan went bad" },
        ],
      },
      {
        prompt: { id: "Tugas mana yang paling ingin kamu kerjakan minggu ini?", en: "Which task would you most like to do this week?" },
        options: [
          { id: "Mendata aset pabrik yang baru pailit", en: "Preparing an auction of machines and buildings" },
          { id: "Menghitung skema cicilan utang yang baru", en: "Working out a new debt repayment schedule" },
          { id: "Menelusuri rekening di luar negeri", en: "Tracing accounts overseas" },
          { id: "Menyusun daftar tagihan kreditur", en: "Compiling the list of creditors' claims" },
        ],
      },
      {
        prompt: { id: "Di rapat kreditur yang memanas, peran mana yang ingin kamu ambil?", en: "In a heated creditors' meeting, which role would you want?" },
        options: [
          { id: "Menyiapkan lelang mesin dan gedung", en: "Explaining how auction proceeds are shared fairly" },
          { id: "Meyakinkan kreditur agar perusahaan diberi kesempatan", en: "Convincing creditors to give the company a chance" },
          { id: "Membuktikan direksi menyembunyikan aset", en: "Proving the directors hid assets" },
          { id: "Memperjuangkan posisi bank klienmu", en: "Fighting for the position of the bank you represent" },
        ],
      },
      {
        prompt: { id: "Bidang mana yang paling ingin kamu perdalam?", en: "Which area would you most like to study further?" },
        options: [
          { id: "Lelang dan penilaian aset", en: "Auctions and asset valuation" },
          { id: "Restrukturisasi utang", en: "Debt restructuring" },
          { id: "Akuntansi forensik", en: "Forensic accounting" },
          { id: "Hukum jaminan dan perbankan", en: "Security and banking law" },
        ],
      },
      {
        prompt: { id: "Keberhasilan mana yang paling berarti bagimu?", en: "Which success would mean the most to you?" },
        options: [
          { id: "Hasil lelang tertinggi untuk para kreditur", en: "The highest auction result for creditors" },
          { id: "Perusahaan selamat dan buruh tetap bekerja", en: "A company saved and its workers kept on" },
          { id: "Aset tersembunyi berhasil ditemukan", en: "Hidden assets found" },
          { id: "Piutang klien kembali penuh", en: "Your client's debt repaid in full" },
        ],
      },
    ],
  },
  flamboyan: {
    tasks: [
      { id: "Memeriksa apakah nama merek baru terlalu mirip dengan merek yang sudah terdaftar.", en: "Checking whether a new brand name is too close to a registered one." },
      { id: "Menjelaskan aturan data pribadi ke tim pembuat aplikasi.", en: "Explaining personal data rules to an app development team." },
      { id: "Mengirim teguran ke penjual yang memakai karya klien tanpa izin.", en: "Sending a warning to a seller using a client's work without permission." },
      { id: "Menyusun perjanjian lisensi untuk lagu, desain, atau perangkat lunak.", en: "Drafting a licence for a song, a design or software." },
      { id: "Belajar cara kerja teknologi baru supaya bisa memberi nasihat hukumnya.", en: "Learning how a new technology works so you can advise on it." },
      { id: "Mengurus pendaftaran merek atau hak cipta sampai sertifikatnya terbit.", en: "Handling a trademark or copyright registration until the certificate is issued." },
      { id: "Menilai aturan apa yang berlaku untuk layanan digital yang belum pernah ada.", en: "Working out which rules apply to a digital service that never existed before." },
      { id: "Menulis syarat dan ketentuan aplikasi dengan bahasa yang mudah dipahami.", en: "Writing an app's terms and conditions in language people understand." },
    ],
    truths: [
      { id: "Aturan berubah cepat, jadi harus terus belajar", en: "Rules change fast, so you must keep learning" },
      { id: "Perlu memahami sisi teknis teknologi", en: "You need to understand the technical side of technology" },
      { id: "Banyak pekerjaan administrasi pendaftaran", en: "A lot of administrative registration work" },
    ],
    branches: [
      {
        name: { id: "Hak cipta & industri kreatif", en: "Copyright & creative industry" },
        about: { id: "Musik, film, gim, konten digital, dan royalti.", en: "Music, film, games, digital content and royalties." },
        nextStep: { id: "Pelajari UU Hak Cipta dan bergabung dengan komunitas kreator.", en: "Study the Copyright Law and join a creator community." },
      },
      {
        name: { id: "Paten & merek", en: "Patents & trademarks" },
        about: { id: "Mendaftarkan dan melindungi merek serta invensi.", en: "Registering and protecting trademarks and inventions." },
        nextStep: { id: "Pelajari penelusuran merek dan paten di pangkalan data DJKI.", en: "Learn to search trademarks and patents in the DJKI database." },
      },
      {
        name: { id: "Pelindungan data & privasi", en: "Data protection & privacy" },
        about: { id: "Kepatuhan UU PDP dan penanganan kebocoran data.", en: "Personal Data Protection Law compliance and handling data breaches." },
        nextStep: { id: "Pelajari UU PDP dan GDPR; ikuti pelatihan dasar keamanan siber.", en: "Study Indonesia's Personal Data Protection Law and the GDPR; take basic cybersecurity training." },
      },
      {
        name: { id: "Fintech & e-commerce", en: "Fintech & e-commerce" },
        about: { id: "Perizinan dan regulasi teknologi finansial serta perdagangan daring.", en: "Licensing and regulation of financial technology and online trade." },
        nextStep: { id: "Pelajari aturan OJK dan BI soal teknologi finansial.", en: "Study OJK and Bank Indonesia rules on financial technology." },
      },
    ],
    questions: [
      {
        prompt: { id: "Klien mana yang paling ingin kamu bantu?", en: "Which client would you most like to help?" },
        options: [
          { id: "Musisi yang lagunya dibajak", en: "A musician whose songs were pirated" },
          { id: "Pemilik merek kopi lokal yang ingin mendaftar", en: "A local coffee brand owner who wants to register" },
          { id: "Aplikasi kesehatan yang butuh kebijakan privasi", en: "A health app that needs a privacy policy" },
          { id: "Startup pinjaman digital yang mengurus izin", en: "A digital lending start-up applying for a licence" },
        ],
      },
      {
        prompt: { id: "Pertanyaan mana yang paling ingin kamu jawab?", en: "Which question would you most like to answer?" },
        options: [
          { id: "Bolehkah karya buatan AI didaftarkan hak ciptanya?", en: "Can a work made by AI be copyrighted?" },
          { id: "Bisakah alat pertanian ciptaan mahasiswa dipatenkan?", en: "Can a farming tool invented by students be patented?" },
          { id: "Apa yang harus dilakukan saat data pengguna bocor?", en: "What must be done when user data leaks?" },
          { id: "Bolehkah aset kripto dijadikan alat bayar?", en: "Can crypto assets be used as payment?" },
        ],
      },
      {
        prompt: { id: "Komunitas mana yang paling ingin kamu ikuti?", en: "Which community would you most like to join?" },
        options: [
          { id: "Kreator konten", en: "Content creators" },
          { id: "Inventor kampus", en: "Campus inventors" },
          { id: "Pegiat keamanan siber", en: "Cybersecurity enthusiasts" },
          { id: "Pelaku startup keuangan", en: "Finance start-up founders" },
        ],
      },
      {
        prompt: { id: "Kursus mana yang paling ingin kamu ambil?", en: "Which course would you most like to take?" },
        options: [
          { id: "Lisensi dan royalti", en: "Licensing and royalties" },
          { id: "Penelusuran paten dan merek", en: "Patent and trademark searches" },
          { id: "UU PDP dan GDPR", en: "The Personal Data Protection Law and GDPR" },
          { id: "Regulasi teknologi finansial", en: "Financial technology regulation" },
        ],
      },
      {
        prompt: { id: "Pencapaian mana yang akan membuatmu paling bangga?", en: "Which achievement would make you proudest?" },
        options: [
          { id: "Kreator mendapat royalti yang layak", en: "A creator receives fair royalties" },
          { id: "Merek lokal terlindungi sampai luar negeri", en: "A local brand is protected overseas" },
          { id: "Perusahaan patuh sebelum terjadi kebocoran", en: "A company complies before any breach happens" },
          { id: "Startup klien resmi berizin", en: "A client's start-up becomes officially licensed" },
        ],
      },
    ],
  },
  karet: {
    tasks: [
      { id: "Menghitung ulang pajak perusahaan dan mencari letak selisihnya.", en: "Recalculating a company's tax and finding where the difference comes from." },
      { id: "Membaca laporan keuangan untuk menemukan risiko pajak.", en: "Reading financial statements to spot tax risks." },
      { id: "Menyusun surat keberatan atas tagihan pajak yang menurut klien keliru.", en: "Writing an objection to a tax bill the client believes is wrong." },
      { id: "Menjelaskan aturan pajak yang rumit dengan contoh angka sederhana.", en: "Explaining complicated tax rules with simple number examples." },
      { id: "Membandingkan dua cara transaksi untuk melihat mana yang pajaknya lebih efisien.", en: "Comparing two ways to do a transaction to see which is more tax-efficient." },
      { id: "Mendampingi klien saat diperiksa petugas pajak.", en: "Accompanying a client during a tax audit." },
      { id: "Mengecek faktur, bukti potong, dan pembukuan sebelum batas lapor.", en: "Checking invoices, withholding slips and books before the filing deadline." },
      { id: "Mengikuti perubahan tarif pajak dan menghitung dampaknya untuk klien.", en: "Following changes in tax rates and calculating how they affect clients." },
    ],
    truths: [
      { id: "Aturan pajak sering berubah", en: "Tax rules change often" },
      { id: "Musim pelaporan pajak sangat sibuk", en: "Tax filing season is very busy" },
      { id: "Banyak angka dan perhitungan detail", en: "Lots of numbers and detailed calculation" },
    ],
    branches: [
      {
        name: { id: "Perencanaan pajak korporasi", en: "Corporate tax planning" },
        about: { id: "Merancang struktur pajak perusahaan yang efisien dan patuh.", en: "Designing tax structures for companies that are efficient and compliant." },
        nextStep: { id: "Pelajari akuntansi perpajakan dan PPh badan.", en: "Study tax accounting and corporate income tax." },
      },
      {
        name: { id: "Sengketa pajak", en: "Tax disputes" },
        about: { id: "Keberatan dan banding di Pengadilan Pajak.", en: "Objections and appeals at the Tax Court." },
        nextStep: { id: "Pelajari hukum acara Pengadilan Pajak dan amati sidangnya.", en: "Study Tax Court procedure and observe its hearings." },
      },
      {
        name: { id: "Pajak internasional", en: "International tax" },
        about: { id: "Transfer pricing dan perjanjian penghindaran pajak berganda.", en: "Transfer pricing and double taxation agreements." },
        nextStep: { id: "Pelajari P3B (tax treaty) dan dokumentasi transfer pricing.", en: "Study tax treaties and transfer pricing documentation." },
      },
      {
        name: { id: "Pajak orang pribadi & UMKM", en: "Personal & small business tax" },
        about: { id: "Membantu individu dan usaha kecil memenuhi kewajiban pajak.", en: "Helping individuals and small businesses meet their tax obligations." },
        nextStep: { id: "Ikut relawan pajak atau tax center di kampus.", en: "Join a tax volunteer programme or your campus tax centre." },
      },
    ],
    questions: [
      {
        prompt: { id: "Klien mana yang paling ingin kamu bantu?", en: "Which client would you most like to help?" },
        options: [
          { id: "Grup perusahaan yang ingin menata struktur pajaknya", en: "A corporate group that wants to tidy up its tax structure" },
          { id: "Perusahaan yang ingin banding atas koreksi pajak", en: "A company that wants to appeal a tax correction" },
          { id: "Perusahaan multinasional yang butuh dokumen transfer pricing", en: "A multinational that needs transfer pricing documents" },
          { id: "Pemilik warung yang bingung menghitung pajak UMKM", en: "A food stall owner confused about small business tax" },
        ],
      },
      {
        prompt: { id: "Pertanyaan mana yang paling ingin kamu pecahkan?", en: "Which question would you most like to solve?" },
        options: [
          { id: "Bagaimana pajak perusahaan efisien tapi tetap patuh?", en: "How can a company's tax be efficient yet compliant?" },
          { id: "Bisakah koreksi pajak ini dibatalkan?", en: "Can this tax correction be cancelled?" },
          { id: "Bagaimana mencegah pajak berganda antarnegara?", en: "How do you prevent double taxation between countries?" },
          { id: "Bagaimana mengisi SPT tahunan dengan benar?", en: "How do you fill in an annual tax return correctly?" },
        ],
      },
      {
        prompt: { id: "Kegiatan mana yang paling ingin kamu ikuti hari ini?", en: "Which activity would you most like to join today?" },
        options: [
          { id: "Rapat dengan direktur keuangan", en: "A meeting with a finance director" },
          { id: "Sidang di Pengadilan Pajak", en: "A hearing at the Tax Court" },
          { id: "Telekonferensi dengan kantor pusat di Singapura", en: "A teleconference with headquarters in Singapore" },
          { id: "Klinik pajak gratis untuk warga", en: "A free tax clinic for residents" },
        ],
      },
      {
        prompt: { id: "Bidang mana yang paling ingin kamu perdalam?", en: "Which area would you most like to study further?" },
        options: [
          { id: "Akuntansi perpajakan", en: "Tax accounting" },
          { id: "Hukum acara Pengadilan Pajak", en: "Tax Court procedure" },
          { id: "Perjanjian penghindaran pajak berganda", en: "Double taxation agreements" },
          { id: "Aturan PPh orang pribadi", en: "Personal income tax rules" },
        ],
      },
      {
        prompt: { id: "Pencapaian mana yang paling berarti bagimu?", en: "Which achievement would mean the most to you?" },
        options: [
          { id: "Klien hemat miliaran secara legal", en: "A client legally saves billions of rupiah" },
          { id: "Menang banding atas koreksi pajak", en: "Winning an appeal against a tax correction" },
          { id: "Struktur pajak lintas negara yang patuh", en: "A compliant cross-border tax structure" },
          { id: "Ratusan UMKM menjadi taat pajak", en: "Hundreds of small businesses become tax compliant" },
        ],
      },
    ],
  },
  cendana: {
    tasks: [
      { id: "Memeriksa apakah produk bank yang baru sudah sesuai aturan regulator.", en: "Checking whether a new bank product follows the regulator's rules." },
      { id: "Menandai transaksi nasabah yang polanya tidak wajar.", en: "Flagging customer transactions with unusual patterns." },
      { id: "Menyusun kebijakan internal yang harus diikuti semua cabang bank.", en: "Writing an internal policy that every bank branch must follow." },
      { id: "Melatih pegawai bank supaya tidak melanggar aturan.", en: "Training bank staff so they don't break the rules." },
      { id: "Menyiapkan jawaban dan dokumen saat regulator memeriksa bank.", en: "Preparing answers and documents when the regulator inspects the bank." },
      { id: "Menghentikan proses yang tidak sesuai prosedur, walaupun bisnis ingin cepat.", en: "Stopping a process that skips procedure even when the business is in a hurry." },
      { id: "Memantau daftar kewajiban lapor bank dan memastikan tidak ada yang terlambat.", en: "Tracking the bank's reporting duties and making sure nothing is late." },
      { id: "Menilai risiko calon nasabah sebelum rekeningnya disetujui.", en: "Assessing a prospective customer's risk before their account is approved." },
    ],
    truths: [
      { id: "Sering dianggap memperlambat bisnis", en: "Often seen as slowing the business down" },
      { id: "Pekerjaan cenderung rutin dan administratif", en: "The work tends to be routine and administrative" },
      { id: "Harus mengikuti aturan yang terus diperbarui", en: "You must follow rules that are constantly updated" },
    ],
    branches: [
      {
        name: { id: "Anti pencucian uang (APU-PPT)", en: "Anti-money laundering (APU-PPT)" },
        about: { id: "Mendeteksi dan melaporkan transaksi mencurigakan.", en: "Detecting and reporting suspicious transactions." },
        nextStep: { id: "Pelajari UU TPPU dan peran PPATK; cari tahu sertifikasi APU-PPT.", en: "Study the Anti-Money Laundering Law and the role of PPATK; look into APU-PPT certification." },
      },
      {
        name: { id: "Kepatuhan regulasi OJK & BI", en: "OJK & BI regulatory compliance" },
        about: { id: "Memastikan produk dan kebijakan bank sesuai aturan regulator.", en: "Making sure bank products and policies follow the regulator's rules." },
        nextStep: { id: "Pelajari aturan OJK dan BI; ikuti sertifikasi kepatuhan perbankan.", en: "Study OJK and Bank Indonesia rules; take a banking compliance certification." },
      },
      {
        name: { id: "Perbankan syariah", en: "Islamic banking" },
        about: { id: "Kepatuhan akad dan produk pada prinsip syariah.", en: "Keeping contracts and products in line with sharia principles." },
        nextStep: { id: "Pelajari fikih muamalah dan fatwa DSN-MUI.", en: "Study Islamic commercial law and DSN-MUI fatwas." },
      },
      {
        name: { id: "Legal kredit & jaminan", en: "Credit & security legal" },
        about: { id: "Dokumen kredit, pengikatan jaminan, dan penanganan kredit bermasalah.", en: "Credit documents, binding of security and handling bad loans." },
        nextStep: { id: "Dalami hukum jaminan dan perjanjian kredit.", en: "Study security law and credit agreements in depth." },
      },
    ],
    questions: [
      {
        prompt: { id: "Di unit mana kamu paling ingin bekerja?", en: "Which unit would you most like to work in?" },
        options: [
          { id: "Unit anti pencucian uang", en: "The anti-money laundering unit" },
          { id: "Unit kepatuhan regulasi", en: "The regulatory compliance unit" },
          { id: "Unit usaha syariah", en: "The Islamic banking unit" },
          { id: "Divisi legal kredit", en: "The credit legal division" },
        ],
      },
      {
        prompt: { id: "Hal mana yang paling ingin kamu tangani lebih dulu?", en: "Which matter would you most like to handle first?" },
        options: [
          { id: "Transaksi mencurigakan dari rekening baru", en: "Suspicious transactions from a new account" },
          { id: "OJK menerbitkan aturan baru minggu ini", en: "A new rule OJK issued this week" },
          { id: "Produk baru perlu opini dewan pengawas syariah", en: "A new product that needs an opinion from the sharia board" },
          { id: "Debitur besar mulai menunggak", en: "A major borrower starting to miss payments" },
        ],
      },
      {
        prompt: { id: "Tugas mana yang paling ingin kamu kerjakan?", en: "Which task would you most like to do?" },
        options: [
          { id: "Menyusun laporan transaksi mencurigakan ke PPATK", en: "Writing a suspicious transaction report to PPATK" },
          { id: "Memetakan dampak aturan baru ke seluruh produk", en: "Mapping how a new rule affects every product" },
          { id: "Meninjau akad murabahah", en: "Reviewing a murabahah contract" },
          { id: "Memeriksa dokumen jaminan sebelum kredit cair", en: "Checking security documents before a loan is paid out" },
        ],
      },
      {
        prompt: { id: "Sertifikasi mana yang paling ingin kamu ambil?", en: "Which certification would you most like to take?" },
        options: [
          { id: "Anti pencucian uang", en: "Anti-money laundering" },
          { id: "Kepatuhan perbankan", en: "Banking compliance" },
          { id: "Perbankan syariah", en: "Islamic banking" },
          { id: "Manajemen risiko kredit", en: "Credit risk management" },
        ],
      },
      {
        prompt: { id: "Di bank, kamu ingin dikenal sebagai apa?", en: "What would you want to be known as in a bank?" },
        options: [
          { id: "Penjaga bank dari uang kotor", en: "The one who keeps dirty money out" },
          { id: "Penerjemah aturan regulator", en: "The translator of regulators' rules" },
          { id: "Penjamin produk sesuai prinsip syariah", en: "The one who keeps products sharia-compliant" },
          { id: "Penjaga keamanan setiap kredit", en: "The one who keeps every loan secure" },
        ],
      },
    ],
  },
};
