# Tuturin

Tuturin adalah aplikasi latihan berbicara bahasa Inggris untuk tugas Mobile Testing, Kelompok 2 NullPointer. Aplikasi ini mengambil inspirasi dari alur belajar Pingo AI: pengguna memilih preferensi, berlatih percakapan, lalu menerima umpan balik.

Proyek dibuat dengan Expo SDK 58 dan React Native. Versi saat ini menggunakan Supabase untuk autentikasi dan penyimpanan data. Pelajar dan admin memakai aplikasi/website yang sama; tampilan setelah login mengikuti role pada profil Supabase.

## Fitur

- Daftar, masuk, reset kata sandi dengan kode OTP 6 digit, dan hapus akun.
- Halaman sambutan animasi, tautan undangan admin, dan layar untuk membuat kata sandi pertama.
- Peran `learner` dan `admin`; pendaftaran baru selalu menjadi pelajar.
- Preferensi belajar: level, tujuan, dan target harian.
- Jalur belajar bertahap sesuai tujuan, dari level yang dipilih; pelajaran berikutnya terbuka setelah pelajaran aktif selesai.
- Katalog awal berisi 18 pelajaran di tiga level, dengan latihan memilih frasa, menyusun kata, dan berbicara.
- Pelajaran terkunci hanya dapat dibuka setelah urutan jalurnya terbuka; tautan langsung ke materi terkunci diarahkan kembali ke Jalur Belajar.
- Foto profil dapat diunggah, diganti, atau dihapus dari halaman Profil; penghapusan mengembalikan gambar bawaan Nala.
- Target harian dan streak terpisah dari progres kursus, sehingga progres jalur tetap tersimpan lintas hari.
- Latihan berbicara dengan Nala, transkrip simulasi, feedback kecocokan transkrip, latihan tata bahasa, dan pilihan jawaban.
- Penyimpanan hasil pelajaran, streak, dan kosakata per akun.
- Fallback katalog lokal ketika daftar pelajaran server tidak dapat dimuat.
- Dashboard admin di dalam aplikasi/website untuk mengelola pelajaran dan akun.
- Navigasi bawah untuk Beranda, Latihan, dan Profil.

Nala dan penilaian bahasa masih berbasis aturan lokal; aplikasi belum menggunakan AI untuk menilai audio atau pelafalan. Pengenalan suara memerlukan development build/APK yang mendukung modul native.

## Menjalankan aplikasi

Persyaratan: Node.js LTS, npm, dan proyek Supabase. Konfigurasi database dan akun dijelaskan di [docs/SETUP_SUPABASE.md](docs/SETUP_SUPABASE.md).

1. Isi `SUPABASE_URL` dan **publishable/anon key** di `config.js`. Jangan gunakan `sb_secret` atau `service_role` key pada aplikasi atau panel admin.
2. Pasang dependensi dan jalankan Expo:

   ```bash
   npm ci
   npx expo start
   ```

Jika Supabase belum dikonfigurasi, aplikasi menampilkan layar petunjuk konfigurasi. Untuk mencoba pengenalan suara, gunakan development build atau APK; Expo Go dapat dipakai untuk menjelajahi UI dan Mode Simulasi.

Untuk menjalankan website dari proyek yang sama, gunakan `npx expo start --web`. Pelajar dan admin membuka alamat yang sama; dashboard admin muncul otomatis setelah login dengan akun ber-role `admin`.

### Login Google

Login Google memakai Supabase Auth OAuth. Aktifkan provider Google di Supabase Dashboard dan tambahkan callback serta redirect berikut:

- Callback Supabase: `https://<PROJECT-REF>.supabase.co/auth/v1/callback`
- Web development: `http://localhost:<PORT>/auth-callback`
- Web production: `https://<DOMAIN>/auth-callback`
- Native: `tuturin://auth-callback`

Gunakan redirect native pada Google Cloud hanya jika konfigurasi OAuth Google meminta daftar URI Web; callback Supabase tetap menjadi Authorized redirect URI utama. Client ID dan secret Google dikonfigurasi di Supabase, bukan disimpan di aplikasi. Untuk native, jalankan development build/APK; Expo Go dapat memiliki pembatasan callback scheme saat OAuth.

## Peran dan pengelolaan

- **Pelajar** mendaftar dan masuk melalui aplikasi, mengatur preferensi, mengerjakan pelajaran, serta melihat progres dan kosakata miliknya.
- **Admin** masuk lewat formulir yang sama. Sesudah login, aplikasi otomatis membuka dashboard admin untuk mengelola pelajaran dan akun.
- Akun admin khusus tidak ditentukan hanya dari alamat email. Buat akun dengan email yang kamu pilih, lalu tetapkan role `admin` satu kali di Supabase. Sesudah itu dashboard admin muncul otomatis setiap kali akun tersebut masuk.
- Perubahan role dan akses data dilindungi oleh RLS serta fungsi database; UI bukan satu-satunya lapisan keamanan.
- Supabase `anon`/publishable key memang digunakan di klien dan harus dibatasi oleh kebijakan RLS. Jangan pernah membagikan secret/service-role key.

Ikuti [docs/SETUP_SUPABASE.md](docs/SETUP_SUPABASE.md) untuk membuat tabel, bucket foto profil, seed materi, dan menetapkan akun admin pertama. Jika database sudah pernah diisi, jalankan ulang `supabase/schema.sql` lalu `supabase/seed.sql`; keduanya aman dijalankan ulang.

Reset kata sandi meminta kode OTP melalui email. Supabase harus memakai template **Reset Password** yang berisi `{{ .Token }}` dan SMTP yang dapat mengirim ke alamat pengguna. Panduan template dan konfigurasi SMTP tersedia di [docs/SETUP_SUPABASE.md](docs/SETUP_SUPABASE.md).

## Struktur proyek

| Lokasi | Tanggung jawab |
|---|---|
| `src/app/` | Route Expo Router dan navigasi |
| `src/screens/` | Komponen layar sambutan, autentikasi, admin, onboarding, latihan, ringkasan, profil, dan status |
| `src/screens/admin/` | Panel admin untuk ringkasan, form dan manajemen materi, tujuan belajar, pengguna, serta field input bersama |
| `src/screens/lesson/` | Komponen tampilan dan hook untuk sesi latihan pelajaran |
| `src/providers/TuturinProvider.js` | State sesi dan koordinasi data untuk layar |
| `src/services/` | Class service/repository untuk autentikasi, profil, pelajaran, progres, dan kosakata |
| `src/domain/lessons.js`, `src/domain/learningPath.js` | Katalog pelajaran dan aturan jalur bertahap serta pembukaan pelajaran |
| `src/data.js`, `src/domain/` | Data bawaan dan aturan latihan/penilaian, mode serta prompt latihan, normalisasi bentuk pelajaran, dan validasi form admin |
| `src/components/ui.js`, `src/theme.js` | Komponen UI bersama, warna, dan tipografi |
| `docs/` | Catatan versi dan riwayat pengembangan |
| `supabase/schema.sql` | Skema, fungsi database, trigger, dan kebijakan RLS |
| `supabase/seed.sql` | Data awal 18 pelajaran dengan 108 frasa latihan |
| `config.js`, `supabase.js` | Konfigurasi dan client Supabase |

Struktur `services` memakai class repository/service agar akses data dan autentikasi terpisah dari UI. React screens tetap berupa komponen fungsional, sesuai pola React.

## Build dan pasang APK Android

Profil `preview` di `eas.json` menghasilkan APK yang bisa dipasang langsung di HP Android, tanpa Expo Go. Pastikan `config.js` berisi Project URL dan publishable/anon key Supabase yang benar. Konfigurasi itu akan tertanam ke dalam APK.

Login ke Expo dan tautkan proyek ke EAS. Perintah `init` hanya perlu dijalankan saat pertama kali:

```bash
npx eas-cli@latest login
npx eas-cli@latest init
```

Mulai build cloud:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Jika diminta, pilih agar EAS mengelola Android keystore. Setelah build selesai, buka tautan artifact dari EAS pada HP, unduh APK, lalu pasang. Android mungkin meminta izin memasang aplikasi dari browser atau file manager.

Setiap perubahan kode aplikasi atau konfigurasi Supabase yang tertanam memerlukan APK baru. Profil `preview` ditujukan untuk instalasi langsung; untuk Google Play siapkan build `.aab` produksi. Lihat [panduan build APK Expo](https://docs.expo.dev/build-reference/apk/).

## Pengujian

### Pemeriksaan kode

Jalankan pemeriksaan kode dan unit test domain:

```bash
npm run lint
npm run test:domain
npm run check:edge
npx expo install --check
```

`check:edge` memerlukan Deno CLI. Konfigurasi Deno hanya dipakai untuk Supabase Edge Function; `tsconfig.json` tetap memeriksa kode Expo tanpa mencampur global `Deno` ke aplikasi. VS Code disiapkan untuk mengaktifkan Deno Language Server hanya di `supabase/functions`.

### Unit test domain
Unit test domain dan cara menambahnya dijelaskan dalam [tests/README.md](tests/README.md).

```bash
npm run test:domain
```

Semua test dijalankan melalui `tests/domain/run.test.js`. Pastikan terminal berada di folder root proyek:

```powershell
Set-Location "E:\Semester 7\Mobile Testing\tuturin"
npm run test:domain
```

Hasil yang diharapkan adalah seluruh test berstatus `pass`. Jika ada test gagal, baca nama test dan assertion pada terminal untuk mengetahui fungsi atau data yang salah.

### Pengujian UI dengan Maestro

Maestro menguji layar, tombol, input, dan alur pengguna pada emulator atau perangkat Android. Pastikan aplikasi sudah terpasang, emulator aktif, dan `adb` dapat melihat perangkat:

```bash
adb devices
```

Pasang APK preview terbaru untuk pengujian:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Setelah APK terpasang, siapkan akun pelajar uji di Supabase. Jangan gunakan akun produksi atau akun admin utama.

Di PowerShell:

```powershell
$env:TEST_EMAIL = "email-pelajar-uji@example.com"
$env:TEST_PASSWORD = "password-pelajar-uji"
$env:TEST_NEW_NAME = "Nama Pelajar Baru"
```

Jalankan suite pelajar:

```powershell
maestro test `
  -e TEST_EMAIL="$env:TEST_EMAIL" `
  -e TEST_PASSWORD="$env:TEST_PASSWORD" `
  -e TEST_NEW_NAME="$env:TEST_NEW_NAME" `
  .maestro/student/flows
```

Flow otomatis mencakup login gagal, login berhasil, logout, navigasi Profil, dan perubahan nama pengguna.

Untuk menguji penghapusan akun, gunakan akun uji khusus karena akun dan data Supabase akan benar-benar dihapus:

```powershell
$env:DELETE_TEST_EMAIL = "akun-hapus-uji@example.com"
$env:DELETE_TEST_PASSWORD = "password-akun-hapus-uji"

maestro test `
  -e DELETE_TEST_EMAIL="$env:DELETE_TEST_EMAIL" `
  -e DELETE_TEST_PASSWORD="$env:DELETE_TEST_PASSWORD" `
  .maestro/student/extended/18-delete-account.yaml
```

Lihat `.maestro/README.md` untuk daftar seluruh flow, akun uji, reset password OTP, registrasi, foto profil, mikrofon, dan pelajaran lengkap.

### Urutan pengujian disarankan

1. Jalankan `npm run lint`.
2. Jalankan `npm run test:domain`.
3. Pasang APK preview terbaru.
4. Jalankan flow login gagal dan login berhasil.
5. Jalankan flow edit nama dan logout.
6. Jalankan pengujian Google OAuth, mikrofon, dan tampilan pada perangkat nyata.
7. Jalankan flow hapus akun hanya memakai akun uji.

`supabase/tests/rls_test.sql` adalah pengujian kebijakan database yang perlu dijalankan pada database Postgres lokal dengan shim pengujian. **Jangan jalankan file di `supabase/tests` pada proyek Supabase asli** karena setup test dapat mengosongkan data.

Keberhasilan lint/config bukan bukti bahwa login, sinkronisasi, mikrofon, maupun APK sudah diuji pada perangkat. Uji alur autentikasi, akun admin/pelajar, RLS, latihan, dan build pada emulator/perangkat setelah proyek Supabase siap.

## Catatan keamanan

- File klien hanya boleh berisi publishable/anon key; secret/service-role key memberi hak istimewa dan tidak boleh masuk ke source, APK, atau panel web.
- Role pengguna tidak boleh dinaikkan sendiri dari aplikasi; penetapan admin awal dilakukan melalui dashboard SQL.
- Kebijakan RLS pada `supabase/schema.sql` wajib diterapkan sebelum aplikasi digunakan dengan data nyata.
- Jika key `sb_secret` pernah tersimpan atau dibagikan melalui source/repository, rotasi/revoke key tersebut di dashboard Supabase dan gunakan publishable/anon key baru untuk klien.
