import { useState } from 'react';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export function useProfileAvatar({ onUpdateAvatar, onRemoveAvatar, setError, setNotice }) {
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [confirmAvatarRemoval, setConfirmAvatarRemoval] = useState(false);

  const pickAvatar = async () => {
    setError('');
    setAvatarBusy(true);
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          throw new Error('Izin akses foto belum diberikan. Izinkan Tuturin mengakses foto lalu coba lagi.');
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
      });
      if (result.canceled) return;
      if (!result.assets?.[0]?.uri) throw new Error('Foto tidak berhasil dipilih. Coba pilih foto lain.');
      await onUpdateAvatar(result.assets[0]);
    } catch (error) {
      setError(error.message || 'Foto profil belum berhasil diperbarui.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const removeAvatar = async () => {
    setAvatarBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await onRemoveAvatar();
      setConfirmAvatarRemoval(false);
      setNotice(result?.cleanupWarning || 'Foto profil dihapus. Gambar bawaan Nala digunakan kembali.');
    } catch (error) {
      setError(error.message || 'Foto profil belum berhasil dihapus.');
    } finally {
      setAvatarBusy(false);
    }
  };

  return { avatarBusy, confirmAvatarRemoval, setConfirmAvatarRemoval, pickAvatar, removeAvatar };
}
