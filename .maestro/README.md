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

## 2. Setelah pelajar lulus, jalankan suite admin

```powershell
maestro test -e ADMIN_EMAIL="$env:ADMIN_EMAIL" -e ADMIN_PASSWORD="$env:ADMIN_PASSWORD" .maestro/admin/flows
```

`01-admin-tabs.yaml` login sebagai admin dan membuka ringkasan, form materi, manajemen materi, tujuan, dan pengguna. Flow ini hanya membaca halaman; tidak menyimpan atau menghapus data.
`02-dashboard-analytics.yaml` menguji tampilan ringkasan analitik admin.
`03-admin-validation.yaml` menguji negatif validasi pelajaran dan tujuan.
`04-admin-login-failure.yaml` menguji login admin dengan kredensial salah.
`05-admin-user-search.yaml` menguji pencarian pengguna yang tidak menghasilkan hasil.

## Flow lanjutan pelajar

Flow di `.maestro/student/extended/` tidak ikut suite rutin karena memerlukan tindakan eksternal atau mengubah data akun. Jalankan satu per satu sesuai kebutuhan.

- **Foto profil:** `13-profile-photo.yaml` mengunggah `assets/nala-profile-peek.jpg` melalui galeri Android. Pilih dan crop gambar manual saat picker terbuka. Flow menghapus avatar yang sudah ada dan menghapus foto uji setelah verifikasi, jadi gunakan akun uji tanpa foto penting.

```powershell
maestro test -e TEST_EMAIL="$env:TEST_EMAIL" -e TEST_PASSWORD="$env:TEST_PASSWORD" .maestro/student/extended/13-profile-photo.yaml
```

- **Mikrofon sungguhan:** `14-live-microphone.yaml` membuka latihan suara dan menunggu hasil sampai 30 detik. Saat flow berjalan, ucapkan kalimat Inggris yang terlihat di layar ke mikrofon emulator/HP. Maestro tidak menghasilkan suara sendiri.

```powershell
maestro test -e TEST_EMAIL="$env:TEST_EMAIL" -e TEST_PASSWORD="$env:TEST_PASSWORD" .maestro/student/extended/14-live-microphone.yaml
```

- **Reset password OTP:** jalankan flow request, buka inbox akun pelajar uji, lalu jalankan flow verifikasi dengan kode terbaru. Gunakan akun khusus reset karena flow kedua mengganti password akun.

```powershell
$env:RESET_EMAIL = 'akun-reset-uji@example.com'
maestro test -e RESET_EMAIL="$env:RESET_EMAIL" .maestro/student/extended/11-reset-request.yaml
$env:RESET_OTP = '123456'
$env:RESET_NEW_PASSWORD = 'password-uji-baru'
maestro test -e RESET_EMAIL="$env:RESET_EMAIL" -e RESET_OTP="$env:RESET_OTP" -e RESET_NEW_PASSWORD="$env:RESET_NEW_PASSWORD" .maestro/student/extended/12-reset-confirm.yaml
```

- **Verifikasi email daftar:** flow pertama membuat akun baru dan mengirim OTP. Gunakan alamat email yang belum pernah terdaftar. Setelah membaca kode terbaru, jalankan flow kedua. Akun baru tetap tersimpan dan masuk ke Beranda setelah onboarding.

```powershell
$env:REGISTER_NAME = 'Pelajar Uji'
$env:REGISTER_EMAIL = 'email-baru-uji@example.com'
$env:REGISTER_PASSWORD = 'password-uji-aman'
maestro test -e REGISTER_NAME="$env:REGISTER_NAME" -e REGISTER_EMAIL="$env:REGISTER_EMAIL" -e REGISTER_PASSWORD="$env:REGISTER_PASSWORD" .maestro/student/extended/16-register-request.yaml
$env:REGISTER_OTP = '123456'
maestro test -e REGISTER_EMAIL="$env:REGISTER_EMAIL" -e REGISTER_OTP="$env:REGISTER_OTP" .maestro/student/extended/17-register-confirm.yaml
```

- **Satu pelajaran lengkap:** `15-full-lesson.yaml` mencoba simulasi suara, pilihan ganda, susun kata, dan ketik manual, lalu menyelesaikan materi. Perlu materi aktif dengan tepat enam kalimat Inggris yang berbeda; kalimat pada langkah keempat maksimal 21 kata; dan `TEST_TYPING_ANSWER` harus sama dengan kalimat Inggris pada langkah keenam. Flow ini menyimpan progres, jadi jalankan memakai akun uji dan siapkan/reset progres materi sebelum mengulang.

```powershell
$env:TEST_TYPING_ANSWER = 'kalimat Inggris pada langkah keenam'
maestro test -e TEST_EMAIL="$env:TEST_EMAIL" -e TEST_PASSWORD="$env:TEST_PASSWORD" -e TEST_TYPING_ANSWER="$env:TEST_TYPING_ANSWER" .maestro/student/extended/15-full-lesson.yaml
```

- **Hapus akun:** `18-delete-account.yaml` menghapus akun dan seluruh data Supabase milik akun uji. Gunakan akun khusus yang boleh dipermanenkan. Konfirmasi pertama tidak membatalkan penghapusan; pastikan tidak memasukkan akun produksi atau akun utama.

```powershell
$env:DELETE_TEST_EMAIL = 'akun-hapus-uji@example.com'
$env:DELETE_TEST_PASSWORD = 'password-akun-hapus-uji'
maestro test -e DELETE_TEST_EMAIL="$env:DELETE_TEST_EMAIL" -e DELETE_TEST_PASSWORD="$env:DELETE_TEST_PASSWORD" .maestro/student/extended/18-delete-account.yaml
```

## Pengujian yang perlu dilakukan manual

Beberapa alur membutuhkan interaksi eksternal atau data uji khusus:

- Flow `14-live-microphone.yaml` menunggu pengguna mengucapkan kalimat yang tampil di layar; Maestro tidak bisa menghasilkan suara sendiri.
- Ambil OTP dari email secara manual di antara flow request dan confirm. Gunakan email uji khusus, bukan akun utama.
- Flow foto memakai pemilih media sistem Android; label dan tata letaknya bisa berbeda antarversi Android.
- Pastikan hasil belajar dan progres tersimpan setelah keluar lalu login lagi.
- Uji perubahan/penerbitan/penghapusan materi, perubahan tujuan, role, atau status pengguna hanya di proyek dan akun Supabase khusus pengujian karena tindakan tersebut mengubah data.

`launchApp.clearState: true` menghapus state lokal aplikasi untuk memulai dari halaman sambutan; ini tidak menghapus akun atau data Supabase. Flow login juga harus memakai akun pelajar, bukan akun admin. Flow setelah login memakai `stopApp: false` agar aplikasi dibawa ke depan tanpa restart di setiap flow.
