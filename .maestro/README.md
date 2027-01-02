# Maestro UI tests Tuturin

Flow dibagi menjadi dua suite agar pengujian akun pelajar selesai lebih dulu, baru pengujian admin. Jalankan aplikasi Android yang sudah terpasang di emulator, lalu pastikan `adb devices` menampilkan emulator.

Pasang APK yang dibangun dari source terbaru sebelum menjalankan flow. APK lama bisa tetap menampilkan UI sebelumnya dan belum memuat `testID` yang dicari Maestro. Profile EAS `preview` di `eas.json` menghasilkan APK untuk emulator.

## Persiapan akun

- Siapkan akun pelajar terverifikasi yang sudah menyelesaikan onboarding dan punya minimal satu materi aktif.
- Siapkan akun admin terverifikasi terpisah.
- Jangan tulis email atau kata sandi asli ke berkas YAML atau commit. Isi lewat environment variable PowerShell.

```powershell
$env:TEST_EMAIL = 'email-pelajar-uji@example.com'
$env:TEST_PASSWORD = 'password-pelajar-uji'
$env:ADMIN_EMAIL = 'email-admin-uji@example.com'
$env:ADMIN_PASSWORD = 'password-admin-uji'
$env:TEST_NEW_NAME = 'Nama Pelajar Baru'
```

## 1. Jalankan suite pelajar

```powershell
maestro test -e TEST_EMAIL="$env:TEST_EMAIL" -e TEST_PASSWORD="$env:TEST_PASSWORD" -e TEST_NEW_NAME="$env:TEST_NEW_NAME" .maestro/student/flows
```

Flow berjalan menurut nomor di nama berkas:

1. `01-auth-modes.yaml` — cek halaman welcome, tombol Google, form daftar/login, dan form lupa sandi tanpa membuat akun atau mengirim email.
2. `02-password-visibility.yaml` — cek tombol tampil/sembunyikan kata sandi.
3. `03-login.yaml` — login dengan akun pelajar dari environment variable.
4. `04-home-profile.yaml` — cek beranda, progres, profil, dan navigasi kembali.
5. `05-learning-path.yaml` — buka tab latihan, cek jalur belajar, lalu kembali ke Beranda agar flow berikutnya mulai dari layar yang benar.
6. `06-lesson-preview.yaml` — cek tujuan pelajaran lalu keluar tanpa mengubah progres.
7. `07-lesson-practice.yaml` — mulai materi, cek petunjuk dan simpan/hapus kosakata, lalu uji transkrip simulasi dengan kecocokan 100%. Flow keluar sebelum menyelesaikan pelajaran.
8. `08-preferences-cancel.yaml` — pilih semua level dan target harian satu per satu lalu batal; preferensi akun tidak berubah.
9. `09-vocabulary-screen.yaml` — login mandiri, buka layar kosakata tersimpan, lalu kembali ke Beranda.
10. `10-login-failure.yaml` — login dengan akun dan kata sandi yang tidak valid, lalu pastikan pesan kesalahan muncul dan halaman tidak berpindah.
11. `11-edit-profile-name.yaml` — login sebagai pelajar, ubah nama profil, dan pastikan nama baru tampil. Gunakan akun uji karena nama permanen akan tersimpan di Supabase.
12. `12-auth-empty-invalid.yaml` — uji login kosong, email tidak valid, password kosong, nama daftar kosong, dan password daftar tidak valid.
13. `13-profile-name-empty.yaml` — uji penyimpanan nama profil kosong dan pastikan pesan validasi muncul serta nama lama tidak berubah.
14. `14-theme-toggle.yaml` — login sebagai pelajar, lalu ganti tema Gelap dan Terang dari halaman Profil.
15. `15-logout.yaml` — keluar dari akun pelajar uji dan pastikan halaman sambutan muncul. Ini flow terakhir suite pelajar.

## Pengujian manual diluar Maestro

Alur berikut tidak dijadikan flow Maestro rutin karena memerlukan interaksi eksternal atau pengujian khusus:

- Login Google OAuth dan callback `tuturin://auth-callback`.
- OTP registrasi/reset password yang dibaca dari inbox email.
- Pemilihan dan crop foto melalui galeri Android.
- Pengucapan mikrofon dan pengenalan suara sungguhan.
- CRUD/publish/hapus materi serta role/status pengguna pada Supabase khusus pengujian.
- Hapus akun, OTP reset/registrasi, dan perubahan data produksi tidak dijalankan pada akun riil.

## Pengujian yang perlu dilakukan manual

Beberapa alur membutuhkan interaksi eksternal atau data uji khusus:

- Tes login Google harus membuka browser, memilih akun, dan memastikan redirect kembali ke aplikasi.
- Ambil OTP registrasi/reset dari email secara manual. Gunakan email uji khusus, bukan akun utama.
- Unggah dan crop foto memakai pemilih media sistem Android; label dan tata letaknya bisa berbeda antarversi Android.
- Ucapkan kalimat latihan ke mikrofon pada perangkat/emulator yang mendukung pengenalan suara.
- Pastikan hasil belajar dan progres tersimpan setelah keluar lalu login lagi.
- Uji perubahan/penerbitan/penghapusan materi, perubahan tujuan, role, atau status pengguna hanya di proyek dan akun Supabase khusus pengujian karena tindakan tersebut mengubah data.

`launchApp.clearState: true` menghapus state lokal aplikasi untuk memulai dari halaman sambutan; ini tidak menghapus akun atau data Supabase. Flow login juga harus memakai akun pelajar, bukan akun admin. Flow setelah login memakai `stopApp: false` agar aplikasi dibawa ke depan tanpa restart di setiap flow.
