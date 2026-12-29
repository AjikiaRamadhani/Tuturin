import { useCallback, useMemo } from 'react';
import { services } from '../services/index.js';

export function useTuturinAccountActions({ user, savedAvatarPath, setProfile, setPhase, setSyncWarning }) {
  const signIn = useCallback((email, password) => services.auth.signIn(email, password), []);
  const signInWithGoogle = useCallback((options) => services.auth.signInWithGoogle(options), []);
  const completeGoogleRedirect = useCallback((url) => services.auth.completeOAuthRedirect(url), []);
  const signUp = useCallback((email, password, name) => services.auth.signUp(email, password, name), []);
  const verifySignUpEmailOtp = useCallback((email, token) => services.auth.verifySignUpEmailOtp(email, token), []);
  const resendSignUpConfirmation = useCallback((email) => services.auth.resendSignUpConfirmation(email), []);
  const resetPassword = useCallback((email) => services.auth.resetPassword(email), []);
  const verifyPasswordResetOtp = useCallback((email, token) => services.auth.verifyPasswordResetOtp(email, token), []);
  const signOut = useCallback(() => services.auth.signOut(), []);

  const deleteAccount = useCallback(async () => {
    if (user && savedAvatarPath) {
      try {
        await services.profiles.removeAvatar(user.id, savedAvatarPath);
      } catch {
        // Hapus akun tetap dilanjutkan jika berkas avatar lama sudah tidak ada.
      }
    }
    await services.auth.deleteAccount();
  }, [user, savedAvatarPath]);

  const savePreferences = useCallback(async (preferences) => {
    if (!user) throw new Error('Sesi akun berakhir. Silakan masuk kembali.');
    await services.profiles.savePreferences(user.id, preferences);
    setProfile((current) => ({ ...current, ...preferences }));
    setPhase('ready');
    setSyncWarning('');
  }, [user, setProfile, setPhase, setSyncWarning]);

  const saveDisplayName = useCallback(async (displayName) => {
    if (!user) throw new Error('Sesi akun berakhir. Silakan masuk kembali.');
    await services.profiles.saveDisplayName(user.id, displayName);
    setProfile((current) => ({ ...current, display_name: displayName.trim() }));
  }, [user, setProfile]);

  const updateAvatar = useCallback(async (asset) => {
    if (!user) throw new Error('Sesi akun berakhir. Silakan masuk kembali.');
    const avatar = await services.profiles.saveAvatar(user.id, asset, savedAvatarPath);
    setProfile((current) => ({ ...current, avatar_path: avatar.path, avatar_url: avatar.url }));
    return avatar.url;
  }, [user, savedAvatarPath, setProfile]);

  const removeAvatar = useCallback(async () => {
    if (!user) throw new Error('Sesi akun berakhir. Silakan masuk kembali.');
    if (!savedAvatarPath) return;
    const result = await services.profiles.removeAvatar(user.id, savedAvatarPath);
    setProfile((current) => ({ ...current, avatar_path: null, avatar_url: null }));
    setSyncWarning(result?.cleanupWarning || '');
    return result;
  }, [user, savedAvatarPath, setProfile, setSyncWarning]);

  return useMemo(() => ({
    signIn, signInWithGoogle, completeGoogleRedirect, signUp, verifySignUpEmailOtp, resendSignUpConfirmation, resetPassword,
    verifyPasswordResetOtp, signOut, deleteAccount, savePreferences, saveDisplayName, updateAvatar, removeAvatar,
  }), [signIn, signInWithGoogle, completeGoogleRedirect, signUp, verifySignUpEmailOtp, resendSignUpConfirmation, resetPassword,
    verifyPasswordResetOtp, signOut, deleteAccount, savePreferences, saveDisplayName, updateAvatar, removeAvatar]);
}
