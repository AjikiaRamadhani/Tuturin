# Setup Tuturin dengan Supabase (akun, database, admin)

Urutannya penting. Total sekitar 30 menit.

## 1. Buat proyek Supabase
1. Buka https://supabase.com, daftar, lalu **New project** (pilih region terdekat, mis. Singapore). Catat password database.
2. Tunggu proyek siap. Buka **Project Settings > API**. Salin dua nilai:
   - **Project URL** (bentuk `https://abcdefgh.supabase.co`)
   - **Publishable key** (atau anon public key pada proyek lama)
   Jangan pernah memakai atau membagikan `sb_secret`/`service_role` key.

## 2. Buat tabel, aturan akses, dan data awal
1. Untuk setup baru, buka **SQL Editor > New query**. Tempel seluruh isi `supabase/schema.sql`, klik **Run**. Untuk proyek yang sudah berjalan, jalankan migration yang belum diterapkan berurutan: `20261220000000_add_ai_lesson_content.sql`, `20261220010000_admin_learning_goals.sql`, `20261220020000_admin_lesson_order.sql`, `20261220030000_admin_learning_summary.sql`, `20261220040000_step_level_analytics.sql`, lalu `20261223010000_verified_admin_users.sql`.
2. Query baru lagi, tempel seluruh isi `supabase/seed.sql`, klik **Run**. Ini memasukkan 18 pelajaran dengan 108 frasa latihan.
3. Cek di **Table Editor**: ada tabel `profiles`, `lessons` (18 baris), `lesson_steps` (108 baris), `lesson_results`, `streaks`, `saved_vocab`, serta bucket Storage `avatars`.
   File schema dan seed aman dijalankan ulang untuk memperbarui proyek yang sudah ada.

## 3. Pengaturan login
Buka **Authentication**:
- **Providers > Email**: pastikan aktif.
  - Aktifkan **Confirm email** agar akun baru hanya bisa masuk setelah pemiliknya mengonfirmasi alamat email. Pengguna cukup mengonfirmasi sekali; login selanjutnya tetap memakai email dan password seperti biasa.
- **URL Configuration**: isi **Site URL** dengan alamat website Tuturin yang akan dipakai. Tambahkan URL berikut ke **Redirect URLs** untuk tautan undangan admin:
  - `tuturin://auth-callback` untuk APK/development build.
  - `http://localhost:8081/auth-callback` untuk website lokal (sesuaikan port jika Expo menampilkan port lain).
  Saat mengundang dari Dashboard, arahkan tautan undangan ke `tuturin://auth-callback` jika kolom redirect tersedia. Reset kata sandi dan konfirmasi pendaftaran memakai kode OTP, jadi tidak memerlukan tautan callback.
- **Email Templates > Confirm signup**: set subject ke `Kode verifikasi email Tuturin`, lalu ganti seluruh isi template dengan HTML ini. Jangan sertakan `{{ .ConfirmationURL }}`; kode di email dimasukkan ke layar konfirmasi di aplikasi.
  ```html
  <div style="margin:0; padding:32px 12px; background-color:#F9FAFB; font-family:Arial,Helvetica,sans-serif; color:#0B1C30;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:520px; margin:0 auto; background-color:#FFFFFF; border:1px solid #E2E8F0; border-radius:24px; overflow:hidden;">
      <tr>
        <td style="padding:28px 32px; background-color:#BC0B3B; color:#FFFFFF;">
          <p style="margin:0; font-size:13px; font-weight:bold; letter-spacing:2px; text-transform:uppercase;">TUTURIN</p>
          <h1 style="margin:12px 0 0; font-size:25px; line-height:1.3;">Konfirmasi emailmu</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:30px 32px 12px;">
          <p style="margin:0; font-size:16px; line-height:1.6;">Hai! Satu langkah lagi sebelum mulai belajar bersama Tuturin. Gunakan kode berikut untuk mengaktifkan akunmu.</p>
          <div style="margin:24px 0; padding:20px 12px; border:1px solid #B4FFF1; border-radius:18px; background-color:#E5F8F4; text-align:center;">
            <p style="margin:0 0 8px; color:#006B5F; font-size:12px; font-weight:bold; letter-spacing:1px; text-transform:uppercase;">Kode verifikasi</p>
            <p style="margin:0; color:#BC0B3B; font-size:34px; line-height:1.3; font-weight:bold; letter-spacing:10px;">{{ .Token }}</p>
          </div>
          <p style="margin:0; color:#38485D; font-size:14px; line-height:1.6;">Masukkan kode ini di aplikasi Tuturin. Kode hanya dapat digunakan sekali.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 32px 28px;">
          <div style="padding:14px 16px; border-radius:14px; background-color:#FFEFD4; color:#795900; font-size:13px; line-height:1.5;">Kalau kamu tidak membuat akun Tuturin, abaikan email ini.</div>
          <p style="margin:22px 0 0; color:#68788F; font-size:12px; line-height:1.5; text-align:center;">Belajar sedikit demi sedikit bersama Tuturin.</p>
        </td>
      </tr>
    </table>
  </div>
  ```
- **Email Templates > Reset Password**: ubah isi email agar menampilkan kode OTP `{{ .Token }}`. Contoh template berwarna:
  ```html
  <div style="margin:0; padding:32px 12px; background-color:#F9FAFB; font-family:Arial,Helvetica,sans-serif; color:#0B1C30;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:520px; margin:0 auto; background-color:#FFFFFF; border:1px solid #E2E8F0; border-radius:24px; overflow:hidden;">
      <tr>
        <td style="padding:28px 32px; background-color:#BC0B3B; color:#FFFFFF;">
          <p style="margin:0; font-size:13px; font-weight:bold; letter-spacing:2px; text-transform:uppercase;">TUTURIN</p>
          <h1 style="margin:12px 0 0; font-size:25px; line-height:1.3;">Atur ulang kata sandi</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:30px 32px 12px;">
          <p style="margin:0; font-size:16px; line-height:1.6;">Hai! Gunakan kode ini untuk melanjutkan dan membuat kata sandi baru.</p>
          <div style="margin:24px 0; padding:20px 12px; border:1px solid #B4FFF1; border-radius:18px; background-color:#E5F8F4; text-align:center;">
            <p style="margin:0 0 8px; color:#006B5F; font-size:12px; font-weight:bold; letter-spacing:1px; text-transform:uppercase;">Kode verifikasi</p>
            <p style="margin:0; color:#BC0B3B; font-size:34px; line-height:1.3; font-weight:bold; letter-spacing:10px;">{{ .Token }}</p>
          </div>
          <p style="margin:0; color:#38485D; font-size:14px; line-height:1.6;">Masukkan kode tersebut di aplikasi Tuturin. Kode ini hanya bisa digunakan sekali.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 32px 28px;">
          <div style="padding:14px 16px; border-radius:14px; background-color:#FFEFD4; color:#795900; font-size:13px; line-height:1.5;">
            Kalau kamu tidak meminta reset kata sandi, abaikan email ini. Akunmu tetap aman.
          </div>
          <p style="margin:22px 0 0; color:#68788F; font-size:12px; line-height:1.5; text-align:center;">Belajar sedikit demi sedikit bersama Tuturin.</p>
        </td>
      </tr>
    </table>
  </div>
  ```
  Untuk flow OTP, ganti seluruh isi template dengan contoh tersebut dan hapus tautan lama yang memakai `{{ .ConfirmationURL }}`. Tautan itu dapat dibuka otomatis oleh pemindai keamanan email sehingga kode dianggap sudah digunakan.
- SMTP bawaan Supabase hanya mengirim ke alamat email anggota organisasi/proyek dan dibatasi sekitar 2 email per jam. Jadi reset password ke email lain bisa gagal walaupun template OTP sudah benar. Untuk menerima email ke alamat umum, atur SMTP sendiri di **Authentication > Emails > SMTP Settings**; tidak perlu domain aplikasi Tuturin untuk menguji flow OTP di aplikasi.
- **Contoh konfigurasi Resend untuk uji awal:** buat akun Resend dengan alamat email yang akan menerima kode, lalu buat API key. Di Supabase, aktifkan Custom SMTP dan isi:
  - Sender email: `onboarding@resend.dev`
  - Sender name: `Tuturin`
  - Host: `smtp.resend.com`
  - Port: `465`
  - Username: `resend`
  - Password: API key Resend (`re_...`)
  Alamat uji `onboarding@resend.dev` hanya dapat dipakai untuk uji ke alamat akun Resend. Agar OTP bisa dikirim ke email pengguna lain, verifikasi domain yang kamu miliki di Resend lalu gunakan alamat pengirim dari domain tersebut. Jangan gunakan `localhost` sebagai host dan jangan masukkan API key ke repo/aplikasi.
- **Alternatif Gmail untuk demo kelompok:** gunakan akun Gmail khusus aplikasi, aktifkan Verifikasi 2 Langkah, lalu buat App Password Google. Di Custom SMTP Supabase, isi Sender email dan Username dengan alamat Gmail yang sama, Sender name `Tuturin`, Host `smtp.gmail.com`, Port `465`, dan Password dengan App Password. Jangan gunakan password login Gmail biasa. Akun kampus/Google Workspace bisa membatasi App Password; jika opsi tersebut tidak tersedia, gunakan layanan SMTP lain.

## 4. Hubungkan aplikasi
1. Buka `config.js`, isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dari langkah 1.
2. Pasang dependensi dari lockfile dengan `npm ci`, lalu jalankan `npx expo start -c`.
   Kalau `config.js` belum diisi, aplikasi menampilkan layar petunjuk, bukan crash.

## 5. Buat akun admin pertama
Pendaftaran tetap membuat akun sebagai pelajar. Admin memakai formulir masuk yang sama, lalu aplikasi menampilkan dashboard khusus berdasarkan role database. Alamat email khusus saja tidak memberi hak admin.
1. Jika akun admin sudah dibuat lewat **Authentication > Users > Add user > Send invitation**, buka email undangannya dari HP yang sudah memasang APK terbaru Tuturin. Setelah redirect Supabase diarahkan ke `tuturin://auth-callback`, aplikasi memverifikasi tautan dan menampilkan layar **Buat password**.
   Kalau akun dibuat lewat **Add user** tanpa invitation, buka aplikasi, pilih **Lupa password?**, masukkan email, lalu masukkan kode OTP dari email dan atur kata sandi baru. Cara yang sama bisa dipakai jika lupa kata sandi.
   Untuk membuat akun admin dari nol, daftar dulu dari aplikasi menggunakan email khusus yang kamu inginkan.
2. Di SQL Editor jalankan (ganti emailnya):
   ```sql
   update public.profiles set role = 'admin' where email = 'emailmu@contoh.com';
   ```
3. Admin berikutnya dapat dijadikan admin dari dashboard Tuturin (tab Pengguna).

## 6. Buka dashboard admin
Jalankan aplikasi atau website Tuturin seperti biasa. Masuk dengan akun yang role-nya `admin`; aplikasi akan langsung membuka dashboard admin. Admin dapat menambah/mengedit/menghapus pelajaran, menerbitkan draf, serta mengubah role dan status pengguna. Akun pelajar tetap masuk ke beranda belajar.

Dashboard memeriksa role dari Supabase dan database tetap menolak perubahan yang tidak berhak. Jangan mengubah aplikasi agar memberi role admin hanya berdasarkan kecocokan email.

### Yang bisa dilakukan admin
- **Pelajaran:** tambah, edit langkah, terbitkan atau sembunyikan (draf), hapus. Pelajar langsung melihat perubahan saat membuka aplikasi lagi, tanpa APK baru.
  Admin juga dapat meminta AI membuat satu paket pelajaran: AI memilih topik, level, dan tujuan dengan melihat daftar materi saat ini, lalu menyiapkan penjelasan, kosakata, dialog, tujuan belajar, dan 6 langkah latihan. Hasil selalu masuk ke formulir sebagai draf; admin perlu memeriksa/mengeditnya lalu menyimpan sebelum menerbitkan.
  Jalur pelajar mengurutkan materi menurut tujuan, level, dan `sort_order`; materi berikutnya terbuka setelah pelajaran sebelumnya diselesaikan.
- **Tujuan belajar:** admin dapat menambah dan mengganti nama tujuan serta mengaktifkan/menonaktifkannya. Tujuan nonaktif disembunyikan dari pilihan baru; materi dan preferensi lama tidak dihapus. Tujuan aktif juga dipakai onboarding dan generator Gemini.
- **Urutan jalur:** admin dapat menaikkan/menurunkan materi di dalam kombinasi tujuan dan level yang sama. Materi beda level tetap mengikuti urutan level belajar.
- **Ringkasan:** lihat jumlah pelajar aktif, materi terbit/draf, progres penyelesaian, rata-rata mastery, progres pelajar terbaru, serta materi dan langkah latihan dengan nilai terendah. Analitik langkah mulai terkumpul setelah migration diterapkan; riwayat lama tidak memiliki nilai per langkah.
- **Pengguna:** daftar dan angka pelajar hanya memasukkan akun yang sudah mengonfirmasi email.
- **Pengguna:** lihat daftar, jumlah pelajaran selesai dan hari terakhir, ubah peran pelajar/admin, nonaktifkan atau aktifkan akun.
  Admin terakhir tidak bisa diturunkan, dinonaktifkan, atau menghapus akunnya (dijaga di database).

### Menyiapkan generator materi AI
Generator memakai Gemini API dari Supabase Edge Function. Kunci Gemini hanya disimpan sebagai secret fungsi, bukan di `config.js` atau APK.

1. Pastikan perubahan SQL di bagian 2 sudah dijalankan.
2. Buat API key di Google AI Studio, lalu tambahkan di **Edge Functions > Secrets**:
   - `GEMINI_API_KEY`: API key dari Google AI Studio.
   - `GEMINI_MODEL` (opsional): model yang tersedia untuk project. Default kode adalah `gemini-3.8-flash`.
   Ketersediaan kuota gratis bergantung pada kelayakan project Google AI Studio. Kalau Gemini menolak akses free tier, fungsi tidak bisa membuat materi sampai project mendapat akses API yang sesuai.
3. Setelah secret disimpan, perbarui fungsi yang sudah ada. Di **Edge Functions > generate-lesson > Code**, ganti isinya dengan `supabase/functions/generate-lesson/index.ts`, lalu klik **Deploy updates**. Kalau memakai CLI:
   ```bash
   npx supabase functions deploy generate-lesson
   ```
   Verifikasi JWT tetap aktif. Jangan menaruh nilai key di file yang dikomit atau membagikan screenshot-nya.
4. Masuk ke Tuturin memakai akun admin aktif dan buka tab **Pelajaran**. Tekan **Buat paket materi dengan AI**, tinjau seluruh isinya, lalu pilih **Simpan sebagai draf**. Terbitkan dari daftar pelajaran setelah kontennya siap.

Setiap pemanggilan mengirim daftar materi ke AI agar pemilihan topik menghindari duplikasi. Jika tombol gagal, cek Edge Function logs, secret `GEMINI_API_KEY`, status akses/kuota/model Google AI Studio, serta role admin akun.

## 7. Membuat APK
Jalankan `npx eas-cli@latest build --platform android --profile preview`. Pasang APK terbaru agar route callback undangan/reset tersedia. Pastikan `config.js` sudah terisi sebelum build,
karena nilainya ikut tertanam di APK.

## Keamanan singkat
- Anon key boleh ada di aplikasi dan halaman admin. Yang menjaga data adalah aturan akses (RLS) di `schema.sql`:
  pelajar hanya membaca pelajaran terbit dan hanya mengakses datanya sendiri; hanya admin yang boleh menulis pelajaran dan mengubah peran.
- Pelajar tidak bisa menaikkan perannya sendiri (dijaga trigger di database, bukan hanya di layar).
- Jangan menaruh `sb_secret` atau `service_role` key di `config.js`, panel admin, atau APK.
- Akun nonaktif tidak bisa membaca pelajaran atau menyimpan progres.
- Pengguna bisa menghapus akunnya sendiri dari menu Akun (semua datanya ikut terhapus).
- Foto profil berada di bucket privat `avatars`; setiap akun hanya bisa membaca, mengunggah, dan menghapus file pada folder dengan ID miliknya. Pengguna dapat mengganti foto atau menghapusnya untuk kembali ke gambar bawaan.
- Jika foto gagal diunggah, pastikan `supabase/schema.sql` sudah dijalankan agar bucket `avatars` dan policy Storage terbentuk. Aplikasi mengunggah data foto sebagai `ArrayBuffer` agar cocok dengan React Native/Expo Go, dan ukuran foto dibatasi 5 MB.

## Hal yang perlu diketahui
- Proyek Supabase gratis **dijeda otomatis jika tidak dipakai sekitar 7 hari**. Buka dashboard lalu klik Restore.
- Gratis tidak ada backup otomatis yang bisa dipulihkan sendiri. Untuk data penting, ekspor berkala atau upgrade.
- Untuk rilis ke Play Store masih perlu: halaman kebijakan privasi (aplikasi menyimpan email dan progres), formulir Data safety,
  dan tanda tangan rilis. Fitur hapus akun di dalam aplikasi sudah ada karena Play Store mensyaratkannya.
- AI saat ini dipakai untuk menyusun draf materi admin. Latihan percakapan dan respons Nala di sesi belajar masih berbasis skrip.

## Uji aturan akses
`supabase/tests/rls_test.sql` menguji aturan akses tabel dan Storage, termasuk pembatasan folder avatar serta akun nonaktif. Butuh Postgres lokal dengan tiruan Supabase:
buat database kosong, jalankan `tests/supabase_shim.sql`, `schema.sql`, `seed.sql`, lalu `tests/rls_test.sql`. Semua baris harus berawalan `ok`.
Jangan menjalankan berkas di folder tests pada proyek Supabase asli (berkas itu mengosongkan tabel pengguna).
