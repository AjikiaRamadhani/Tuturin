export function friendlyError(err) {
  const message = String((err && (err.message || err.error_description)) || err || '');
  const code = String(err?.code || '');
  if (code === 'email_address_not_authorized' || /email address not authorized/i.test(message)) {
    return 'Supabase belum mengizinkan alamat email ini. SMTP bawaan hanya bisa mengirim ke email anggota tim proyek. Tambahkan email ke tim Supabase atau atur SMTP sendiri.';
  }
  if (code === 'over_email_send_rate_limit' || /email rate limit exceeded|over_email_send_rate_limit/i.test(message)) {
    return 'Batas pengiriman email Supabase tercapai. Tunggu sebelum mencoba lagi atau atur SMTP sendiri.';
  }
  if (/error sending recovery email/i.test(message)) {
    return 'Supabase gagal mengirim email reset. Periksa Authentication > Logs untuk melihat apakah penyebabnya template email atau pengaturan SMTP.';
  }
  if (/otp_expired|token has expired|otp.*expired|invalid.*otp|invalid.*token/i.test(message)) {
    return 'Kode sudah kedaluwarsa atau tidak valid. Minta kode baru, lalu gunakan kode dari email terbaru untuk alamat yang sama.';
  }
  if (/bucket not found/i.test(message)) return 'Penyimpanan foto belum siap. Jalankan ulang supabase/schema.sql di SQL Editor.';
  if (/row.level security|row-level security|violates row-level security/i.test(message)) {
    return 'Supabase menolak perubahan ini karena aturan akses. Jalankan ulang supabase/schema.sql untuk memasang aturan terbaru.';
  }
  if (/payload too large|file size limit/i.test(message)) return 'Ukuran foto maksimal 5 MB.';
  if (/mime type.*not supported|unsupported.*mime/i.test(message)) return 'Pilih foto berformat JPG, PNG, atau WebP.';
  if (/invalid login credentials/i.test(message)) return 'Email atau password salah.';
  if (/already registered|already been registered/i.test(message)) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (/email not confirmed/i.test(message)) return 'Email belum dikonfirmasi. Buka tautan konfirmasi di emailmu.';
  if (/password.*(at least|should be)/i.test(message)) return 'Password terlalu pendek.';
  if (/rate limit|too many/i.test(message)) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  if (/network|failed to fetch|fetch failed|timeout/i.test(message)) return 'Tidak ada koneksi internet. Periksa jaringanmu.';
  if (/unable to validate email|invalid.*email/i.test(message)) return 'Format email tidak valid.';
  return 'Terjadi kesalahan. Coba lagi.';
}

