# Menyalakan Pohon Pro

Kerjakan dengan Midtrans **Sandbox** dulu. Tidak ada uang sungguhan yang berpindah.

1. **Database.** Buka Supabase > SQL Editor, tempel isi `migrations/005_pohon_pro.sql`, lalu Run (sekali saja).
2. **Kunci rahasia.** Salin `functions/.env.example` menjadi `functions/.env`, lalu isi:
   - `MIDTRANS_SERVER_KEY`: dashboard Midtrans mode Sandbox > Settings > Access Keys.
   - `SITE_URL`: `http://localhost:3010` saat uji coba, alamat situs asli saat rilis.
   - `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`: dari penyedia AI pilihanmu.
3. **Unggah fungsi.** Dari folder proyek:
   ```
   npx supabase login
   npx supabase link --project-ref KODE_PROYEK
   npx supabase secrets set --env-file supabase/functions/.env
   npx supabase functions deploy
   ```
4. **Webhook.** Di Midtrans > Settings, isi Payment Notification URL dengan
   `https://KODE_PROYEK.supabase.co/functions/v1/midtrans-webhook`.
   Tanpa langkah ini pembayaran berhasil tetapi Pro tidak aktif.
5. **Coba.** Jalankan `npm run dev`, masuk dengan akun yang sudah punya hasil tes, buka `/pro`, lalu bayar memakai simulator Sandbox Midtrans.

`KODE_PROYEK` adalah bagian depan alamat Supabase-mu.

## Sebelum menerima uang sungguhan

- Ganti ke server key Production, set `MIDTRANS_IS_PRODUCTION=true` dan `SITE_URL` ke alamat asli, lalu ulangi `secrets set`.
- Isi juga Payment Notification URL di mode Production.
- Hapus akses hasil uji coba: `delete from public.pro_access; delete from public.pro_orders;`

## Mengubah nanti

- Harga dan kuota chat: `functions/_shared/plans.ts`, lalu deploy ulang fungsi dan situs.
- Profil profesi di `src/data/trees.ts`: jalankan `npm run sync:functions`, lalu deploy ulang fungsi.
