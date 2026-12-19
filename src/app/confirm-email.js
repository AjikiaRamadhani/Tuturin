import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Title, Card, Button, Brand, Icon, T } from '../components/ui.js';
import { colors, fonts } from '../theme.js';
import { useTuturin } from '../providers/TuturinProvider.js';

export default function ConfirmEmailRoute() {
  const params = useLocalSearchParams();
  const email = Array.isArray(params.email) ? params.email[0] : params.email;
  const { verifySignUpEmailOtp, resendSignUpConfirmation } = useTuturin();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const verify = async () => {
    const token = code.replace(/\D/g, '');
    if (!email) return setError('Email pendaftaran tidak ditemukan. Kembali dan coba daftar lagi.');
    if (token.length !== 6) return setError('Masukkan kode verifikasi 6 digit dari emailmu.');
    setBusy(true);
    setError('');
    setInfo('');
    try {
      await verifySignUpEmailOtp(email, token);
      router.replace('/onboarding');
    } catch (e) {
      setError(e.message || 'Kode tidak valid atau sudah kedaluwarsa. Minta kode baru lalu coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (!email) return setError('Email pendaftaran tidak ditemukan. Kembali dan coba daftar lagi.');
    setBusy(true);
    setError('');
    setInfo('');
    try {
      await resendSignUpConfirmation(email);
      setCode('');
      setInfo(`Kode baru sudah dikirim ke ${email}. Gunakan kode terbaru dari email.`);
    } catch (e) {
      setError(e.message || 'Kode belum bisa dikirim ulang. Coba lagi sebentar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen avoidKeyboard>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
        <Icon name="arrow-back" color={colors.primary} />
        <T v="bodyBold" color={colors.primary} style={{ marginLeft: 8 }}>Kembali</T>
      </Pressable>
      <Brand />
      <Title testID="confirm-email-title" style={{ marginTop: 24, marginBottom: 8 }}>Cek emailmu, ya!</Title>
      <T color={colors.muted} style={{ marginBottom: 20 }}>
        Kami mengirim kode verifikasi 6 digit ke {email || 'email pendaftaranmu'}. Masukkan kodenya untuk mengaktifkan akun Tuturin.
      </T>

      <Card>
        <T v="label" color={colors.muted} style={{ marginBottom: 8 }}>Kode verifikasi</T>
        <TextInput
          testID="confirm-email-code"
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          maxLength={6}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          placeholder="______"
          placeholderTextColor={colors.muted}
          style={{
            borderWidth: 1.5,
            borderColor: colors.border,
            borderRadius: 18,
            paddingVertical: 15,
            paddingHorizontal: 16,
            fontSize: 26,
            fontFamily: fonts.bold,
            letterSpacing: 10,
            textAlign: 'center',
            color: colors.text,
            backgroundColor: colors.surface,
          }}
        />
        {error ? <T testID="confirm-email-error" color={colors.bad} style={{ marginTop: 12 }}>{error}</T> : null}
        {info ? <T testID="confirm-email-info" color={colors.teal} style={{ marginTop: 12 }}>{info}</T> : null}
        <View style={{ marginTop: 18 }}>
          <Button testID="confirm-email-submit" label={busy ? 'Memeriksa...' : 'Konfirmasi Email'} disabled={busy} iconRight="arrow-forward" onPress={verify} />
        </View>
      </Card>

      <Pressable testID="confirm-email-resend" onPress={resend} disabled={busy} accessibilityRole="button" style={{ alignItems: 'center', padding: 14, opacity: busy ? 0.5 : 1 }}>
        <T v="bodyBold" color={colors.primary}>{busy ? 'Memproses...' : 'Kirim ulang kode'}</T>
      </Pressable>
      <T v="caption" color={colors.muted} style={{ textAlign: 'center' }}>
        Kode belum terlihat? Periksa folder spam atau tunggu sebentar sebelum meminta kode baru.
      </T>
    </Screen>
  );
}
