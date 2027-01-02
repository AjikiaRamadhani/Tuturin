# Unit Test Tuturin

Unit test menguji logika/aturan aplikasi tanpa membuka layar Android atau mengakses Supabase.

## Persyaratan

- Node.js LTS
- Dependencies proyek sudah terpasang:

```bash
npm ci
```

## Menjalankan semua unit test

Dari folder root proyek:

```bash
npm run test:domain
```

Perintah tersebut menjalankan `tests/domain/run.test.js`, yang memuat seluruh file test domain.

Untuk Windows PowerShell:

```powershell
Set-Location "E:\Semester 7\Mobile Testing\tuturin"
npm run test:domain
```

## Daftar unit test

| File | Bagian yang diuji |
|---|---|
| `tests/domain/lessonModel.test.js` | Konversi form, validasi materi, dan struktur data pelajaran |
| `tests/domain/lessonPractice.test.js` | Urutan latihan, prompt, pilihan jawaban, dan susunan kata |
| `tests/domain/authValidation.test.js` | Field nama, email, password, login, daftar, dan lupa password |
| `tests/domain/learnerProgress.test.js` | Progres harian, streak, kosakata, penguasaan, dan durasi |
| `tests/domain/learningPath.test.js` | Status pelajaran, urutan pembukaan, dan pelajaran berikutnya |
| `tests/domain/practiceEvaluation.test.js` | Normalisasi teks, skor kecocokan ucapan, kata tambahan, dan aturan tata bahasa |
| `tests/domain/lessonFeedback.test.js` | Balasan Nala, batas percobaan, intro, dan petunjuk |
| `tests/domain/lessonCatalog.test.js` | Urutan materi, rekomendasi tujuan, pencarian, dan sesi kalimat |
| `tests/domain/lessonModelEdge.test.js` | Normalisasi step, JSON, ID, durasi, tujuan, kosakata, dan dialog |
| `tests/domain/practiceEvaluationEdge.test.js` | Edge case teks, skor, transkrip ekstra, dan tata bahasa |
| `tests/domain/learnerProgressEdge.test.js` | Format tanggal, preferensi, streak, mastery, dan progress kosong |
| `tests/domain/lessonModel.test.js` (bagian admin) | Validasi draft pelajaran kosong/tidak valid, tujuan aktif, level, durasi, langkah, kosakata, dan dialog |

## Contoh menambah unit test

Tambahkan test baru ke folder `tests/domain/` menggunakan Node test runner:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';

test('nama tidak boleh kosong', () => {
  assert.equal('   '.trim(), '');
});
```

Setelah membuat file test, daftarkan file tersebut di:

```text
tests/domain/run.test.js
```

Contoh:

```javascript
import './namaTest.test.js';
```

## Hasil yang diharapkan

Hasil yang sukses menampilkan test berstatus `pass`, misalnya:

```text
73 tests
73 pass
0 fail
```

Jika ada test gagal:

1. baca nama test yang menampilkan `fail`;
2. baca assertion/expected value pada error;
3. periksa fungsi domain yang diuji;
4. perbaiki kode atau perbaiki test jika aturan testnya salah;
5. jalankan kembali `npm run test:domain`.

## Perbedaan unit test dan Maestro

- Unit test menguji fungsi/logika kecil dan tidak membuka aplikasi.
- Maestro menguji tombol, layar, input, dan alur pengguna Android.
- Unit test tidak menguji Google OAuth, kamera, mikrofon, atau database Supabase secara langsung.
- Alur tersebut dijalankan melalui Maestro dan pengujian manual.

Perubahan yang memengaruhi UI atau alur akun sebaiknya memiliki unit test untuk logika dan flow Maestro untuk perilaku pengguna.
