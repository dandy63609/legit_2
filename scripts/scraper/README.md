# Pencari peluang

Admin menekan **Cari peluang baru** di `/admin`, lalu GitHub mencari lomba, sertifikasi, dan event hukum.
Hasilnya masuk ke bagian **Temuan yang menunggu ditinjau**. Tidak ada jadwal otomatis. Mahasiswa baru melihatnya setelah admin menyetujui.

## Menyalakan (sekali saja)

1. **Buat tiga kunci gratis.**
   - Tavily (mencari website): https://app.tavily.com
   - Google AI Studio (merapikan teks): https://aistudio.google.com/apikey
   - Apify (hashtag Instagram, boleh dilewati): https://console.apify.com > Settings > API & Integrations
2. **Buat satu kata sandi acak** untuk pencari ini, lalu simpan sementara:
   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. **Database.** Buka Supabase > SQL Editor, tempel isi `supabase/migrations/006_opportunity_scraper.sql`, lalu Run (sekali saja).
4. **Unggah fungsi.** Dari folder proyek:
   ```
   npx supabase login
   npx supabase link --project-ref KODE_PROYEK
   npx supabase secrets set SCRAPER_TOKEN=KATA_SANDI_DARI_LANGKAH_2
   npx supabase functions deploy scrape-ingest start-scrape
   ```
5. **Simpan kunci di GitHub.** Buka repo > Settings > Secrets and variables > Actions.

   Tab **Secrets** (tidak bisa dibaca orang lain):
   - `TAVILY_API_KEY`
   - `GEMINI_API_KEY`
   - `APIFY_TOKEN`
   - `SCRAPER_TOKEN`: kata sandi dari langkah 2

   Instagram menyala sendiri setelah `APIFY_TOKEN` disimpan. Untuk mematikannya, buka tab **Variables**
   dan buat `INSTAGRAM_ENABLED` dengan isi `false`.

6. **Token untuk tombol di `/admin`.** Buka https://github.com/settings/personal-access-tokens/new
   - Repository access: **Only select repositories**, pilih repo ini saja
   - Permissions > Repository permissions > **Actions: Read and write**
   - Simpan tokennya di Supabase > Edge Functions > Secrets dengan nama `GITHUB_ACTIONS_TOKEN`

   Catat tanggal kedaluwarsanya. Setelah itu tombolnya berhenti berfungsi sampai diganti token baru.

7. **Coba tanpa menyimpan (opsional).** Setelah kode ini ada di branch `main`, buka tab Actions > **Scrape opportunities** > Run workflow.
   Biarkan centang uji coba untuk melihat hasil tanpa menyimpan. Hapus centangnya untuk mengisi `/admin`.

Jangan pernah menaruh kunci di dalam kode atau di chat. Repo ini publik.

## Setiap kali mencari

Admin menekan **Cari peluang baru**, menunggu 7 sampai 10 menit, lalu mencocokkan tenggat dan tautan dengan sumbernya, lalu menyetujui atau menolak.
Tanda oranye berarti perlu dicek lebih teliti. Targetnya paling lama 20 menit.

Tiap pencarian memakai kata kunci berikutnya di daftar, jadi dua pencarian mencakup semuanya.
Kuota gratis cukup untuk sekitar satu pencarian per hari.

## Kalau ada masalah

- **GitHub menolak tokennya:** token di langkah 6 kedaluwarsa atau izinnya kurang. Buat yang baru.
- **Pencarian gagal:** buka tab Actions di GitHub, klik run terakhir, lalu baca pesannya.
- **Tavily HTTP 432:** jatah gratis 1.000 pencarian bulan ini habis.
- **Gemini HTTP 429:** jatah harian habis. Sisanya dibaca di pencarian berikutnya.
- **Gemini HTTP 404:** nama modelnya sudah diganti. Isi variable `GEMINI_MODEL` dengan nama baru dari AI Studio.

## Mengubah nanti

Kata pencarian, hashtag, dan batas per pencarian ada di `config.ts`. Jalankan `npm run test:scraper` setelah mengubahnya.

## Batas yang sengaja dibuat

- Pencari ini hanya bisa menambah antrean. Ia tidak bisa menayangkan peluang atau membaca data mahasiswa.
- `robots.txt` setiap website diikuti. Media sosial tidak pernah dibuka langsung.
- Instagram dibaca lewat Apify, tanpa akun Legit. Ini tetap berisiko melanggar ketentuan Instagram, jadi ada tombol matinya.
- Yang disimpan hanya detail acara dan tautan ke sumber, bukan poster, caption lengkap, atau komentar.
