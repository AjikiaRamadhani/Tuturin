import { useState } from 'react';
import { validateAuth } from './authValidation.js';

export function useAuthForm({
  onSignIn,
  onSignUp,
  onResendConfirmation,
  onSignUpConfirmationRequired,
  onReset,
  initialMode = 'login',
}) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfo('');
    setConfirmationEmail('');
  };

  const submit = async () => {
    setInfo('');
    const problem = validateAuth(mode, { name, email, password });
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setBusy(true);
    try {
      const mail = email.trim();
      if (mode === 'login') {
        await onSignIn(mail, password);
      } else if (mode === 'register') {
        const result = await onSignUp(mail, password, name.trim());
        if (result?.needsConfirmation) {
          setInfo(`Kode konfirmasi dikirim ke ${mail}. Masukkan kode dari email untuk mengaktifkan akun.`);
          setConfirmationEmail(mail);
          setMode('login');
          setPassword('');
          onSignUpConfirmationRequired?.(mail);
        }
      } else {
        await onReset(mail);
        setInfo('Jika email terdaftar, kode verifikasi sudah dikirim. Periksa emailmu.');
      }
    } catch (submitError) {
      if (mode === 'login' && (submitError.original?.code === 'email_not_confirmed' || /email belum dikonfirmasi/i.test(submitError.message || ''))) {
        setConfirmationEmail(email.trim());
      }
      setError(submitError.message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  const resendConfirmation = async () => {
    if (!confirmationEmail || !onResendConfirmation) return;
    setBusy(true);
    setError('');
    try {
      await onResendConfirmation(confirmationEmail);
      setInfo(`Jika akun ${confirmationEmail} belum dikonfirmasi, tautan baru sudah dikirim.`);
    } catch (resendError) {
      setError(resendError.message || 'Email konfirmasi belum bisa dikirim. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return {
    mode, setMode, name, setName, email, setEmail, password, setPassword,
    error, info, confirmationEmail, busy, switchMode, submit, resendConfirmation,
  };
}
