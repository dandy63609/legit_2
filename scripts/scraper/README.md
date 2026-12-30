# Pencari peluang harian

Setiap hari pukul 04.17 WIB, GitHub mencari lomba, sertifikasi, dan event hukum. Hasilnya masuk ke
`/admin`, bagian **Temuan yang menunggu ditinjau**. Mahasiswa baru melihatnya setelah admin menyetujui.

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
   npx supabase functions deploy scrape-ingest
   ```
5. **Simpan kunci di GitHub.** Buka repo > Settings > Secrets and variables > Actions.

   Tab **Secrets** (tidak bisa dibaca orang lain):
   - `TAVILY_API_KEY`
   - `GEMINI_API_KEY`
   - `APIFY_TOKEN`
   - `SCRAPER_TOKEN`: kata sandi dari langkah 2

   Tab **Variables**:
   - `SCRAPE_INGEST_URL`: `https://KODE_PROYEK.supabase.co/functions/v1/scrape-ingest`
   - `INSTAGRAM_ENABLED`: `true` untuk menyalakan Instagram. Kosongkan untuk mematikannya.

6. **Coba.** Setelah kode ini ada di branch `main`, buka tab Actions > **Scrape opportunities** > Run workflow.
   Biarkan centang uji coba untuk melihat hasil tanpa menyimpan. Hapus centangnya untuk mengisi `/admin`.

Jangan pernah menaruh kunci di dalam kode atau di chat. Repo ini publik.

## Setiap hari

Seorang admin membuka `/admin`, mencocokkan tenggat dan tautan dengan sumbernya, lalu menyetujui atau menolak.
Tanda oranye berarti perlu dicek lebih teliti. Targetnya paling lama 20 menit per hari.

## Kalau ada masalah

- **Pencarian terakhir lebih dari 36 jam lalu:** buka tab Actions. GitHub mematikan jadwal kalau repo publik
  tidak ada perubahan selama 60 hari. Klik **Enable workflow**.
- **Tavily HTTP 432:** jatah gratis 1.000 pencarian bulan ini habis.
- **Gemini HTTP 429:** jatah harian habis. Sisanya dibaca besok.
- **Gemini HTTP 404:** nama modelnya sudah diganti. Isi variable `GEMINI_MODEL` dengan nama baru dari AI Studio.

## Mengubah nanti

Kata pencarian, hashtag, dan batas harian ada di `config.ts`. Jalankan `npm run test:scraper` setelah mengubahnya.

## Batas yang sengaja dibuat

- Pencari ini hanya bisa menambah antrean. Ia tidak bisa menayangkan peluang atau membaca data mahasiswa.
- `robots.txt` setiap website diikuti. Media sosial tidak pernah dibuka langsung.
- Instagram dibaca lewat Apify, tanpa akun Legit. Ini tetap berisiko melanggar ketentuan Instagram, jadi ada tombol matinya.
- Yang disimpan hanya detail acara dan tautan ke sumber, bukan poster, caption lengkap, atau komentar.
