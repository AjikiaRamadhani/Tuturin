import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Title, Card, Button, T, Icon } from '../components/ui.js';
import { colors, fonts } from '../theme.js';
import { services } from '../services/index.js';
import { useTuturin } from '../providers/TuturinProvider.js';

const inputStyle = {
  borderWidth: 1.5, borderColor: colors.border, borderRadius: 16,
  paddingVertical: 14, paddingHorizontal: 15, fontSize: 18,
  fontFamily: fonts.regular, color: colors.text, backgroundColor: colors.surface,
  marginTop: 8,
};

function Stepper({ active }) {
  const steps = ['Email', 'Kode', 'Sandi Baru'];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 22 }}>
      {steps.map((label, index) => {
        const current = index + 1 === active;
        const done = index + 1 < active;
        return (
          <React.Fragment key={label}>
            {index > 0 ? <View style={{ height: 1, flex: 1, backgroundColor: colors.border, marginHorizontal: 8 }} /> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: current || done ? colors.primary : colors.surfaceHigh }}>
                {done ? <Icon name="checkmark" size={14} color="#FFFFFF" /> : <T v="caption" color={current ? '#FFFFFF' : colors.muted}>{index + 1}</T>}
              </View>
              <T v="caption" color={current ? colors.primary : colors.muted} style={{ marginLeft: 5 }}>{label}</T>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

export default function SetPasswordRoute() {
  const params = useLocalSearchParams();
  const email = Array.isArray(params.email) ? params.email[0] : params.email;
  const { session, verifyPasswordResetOtp } = useTuturin();
  const [stage, setStage] = useState(email && !session ? 'otp' : 'password');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [focusedInput, setFocusedInput] = useState('');

  const verifyCode = async () => {
    const code = otp.replace(/\D/g, '');
    if (code.length !== 6) return setError('Masukkan kode verifikasi 6 digit.');
    setBusy(true); setError(''); setInfo('');
    try {
      await verifyPasswordResetOtp(email, code);
      setStage('password');
    } catch (e) {
      setError(e.message || 'Kode tidak valid atau sudah kedaluwarsa.');
    } finally { setBusy(false); }
  };

  const resendCode = async () => {
    setBusy(true); setError(''); setInfo('');
    try {
      await services.auth.resetPassword(email);
      setInfo('Kalau email terdaftar, kode baru sudah dikirim.');
      setOtp('');
    } catch (e) { setError(e.message || 'Kode belum bisa dikirim. Coba lagi.'); }
    finally { setBusy(false); }
  };

  const save = async () => {
    if (password.length < 8) return setError('Password minimal 8 karakter.');
    if (password !== confirm) return setError('Konfirmasi password belum sama.');
    setBusy(true); setError('');
    try {
      await services.auth.updatePassword(password);
      router.replace('/');
    } catch (e) { setError(e.message || 'Password gagal diperbarui. Verifikasi kode terbaru lalu coba lagi.'); }
    finally { setBusy(false); }
  };

  const onFieldFocus = (name) => setFocusedInput(name);
  const fieldStyle = (name) => [inputStyle, focusedInput === name && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }];

  return (
    <Screen avoidKeyboard>
      <Pressable onPress={() => stage === 'otp' ? router.replace('/auth?mode=forgot') : router.back()} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
        <Icon name="arrow-back" color={colors.ink} />
        <T v="bodyBold" style={{ marginLeft: 8 }}>Kembali</T>
      </Pressable>
      <Stepper active={stage === 'otp' ? 2 : 3} />

      {stage === 'otp' ? (
        <>
          <Title testID="reset-otp-title">Masukkan Kode</Title>
          <T color={colors.muted} style={{ marginTop: 8, marginBottom: 20 }}>
            Kami mengirim kode verifikasi 6 digit ke {email}.
          </T>
          <Card>
            <T v="label" color={colors.muted}>Kode Verifikasi (6 Digit)</T>
            <TextInput
              testID="reset-otp"
              value={otp}
              onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 6))}
              onFocus={() => onFieldFocus('otp')}
              onBlur={() => onFieldFocus('')}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={6}
              selectionColor={colors.primary}
              cursorColor={colors.primary}
              placeholder="______"
              placeholderTextColor={colors.muted}
              style={[fieldStyle('otp'), { textAlign: 'center', letterSpacing: 10, fontSize: 24 }]}
            />
            {error ? <T testID="reset-otp-error" color={colors.bad} style={{ marginTop: 12 }}>{error}</T> : null}
            {info ? <T color={colors.teal} style={{ marginTop: 12 }}>{info}</T> : null}
            <View style={{ marginTop: 18 }}><Button testID="reset-otp-submit" label={busy ? 'Memeriksa...' : 'Verifikasi Kode'} disabled={busy} onPress={verifyCode} /></View>
            <Pressable testID="reset-change-email" onPress={() => router.replace('/auth?mode=forgot')} accessibilityRole="button" style={{ alignItems: 'center', padding: 14 }}>
              <T v="bodyBold" color={colors.primary}>Ganti Email</T>
            </Pressable>
            <Pressable testID="reset-resend-code" onPress={resendCode} disabled={busy} accessibilityRole="button" style={{ alignItems: 'center', paddingVertical: 8 }}>
              <T v="bodyBold" color={colors.primary}>Kirim Ulang Kode</T>
            </Pressable>
          </Card>
        </>
      ) : (
        <>
          <Title testID="set-password-title">Atur Kata Sandi Baru</Title>
          <T color={colors.muted} style={{ marginTop: 8, marginBottom: 20 }}>
            Buat kata sandi baru yang kuat untuk menjaga keamanan akunmu.
          </T>
          <Card>
            {session ? (
              <>
                <T v="label" color={colors.muted}>Kata Sandi Baru</T>
                <View style={[fieldStyle('new'), { flexDirection: 'row', alignItems: 'center', paddingVertical: 0, paddingHorizontal: 0 }]}>
                  <TextInput testID="new-password" value={password} onChangeText={setPassword} onFocus={() => onFieldFocus('new')} onBlur={() => onFieldFocus('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} secureTextEntry={!passwordVisible} autoCapitalize="none" placeholder="Minimal 8 karakter" style={{ flex: 1, paddingVertical: 14, paddingLeft: 15, fontSize: 18, fontFamily: fonts.regular, color: colors.text }} />
                  <Pressable testID="new-password-visibility" onPress={() => setPasswordVisible((visible) => !visible)} accessibilityRole="button" accessibilityLabel={passwordVisible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} accessibilityState={{ selected: passwordVisible }} hitSlop={8} style={{ padding: 12 }}>
                    <Icon name={passwordVisible ? 'eye-off-outline' : 'eye-outline'} color={colors.muted} />
                  </Pressable>
                </View>
                <T v="label" color={colors.muted} style={{ marginTop: 16 }}>Konfirmasi Kata Sandi</T>
                <View style={[fieldStyle('confirm'), { flexDirection: 'row', alignItems: 'center', paddingVertical: 0, paddingHorizontal: 0 }]}>
                  <TextInput testID="confirm-password" value={confirm} onChangeText={setConfirm} onFocus={() => onFieldFocus('confirm')} onBlur={() => onFieldFocus('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} secureTextEntry={!confirmVisible} autoCapitalize="none" placeholder="Ketik ulang kata sandi" style={{ flex: 1, paddingVertical: 14, paddingLeft: 15, fontSize: 18, fontFamily: fonts.regular, color: colors.text }} />
                  <Pressable testID="confirm-password-visibility" onPress={() => setConfirmVisible((visible) => !visible)} accessibilityRole="button" accessibilityLabel={confirmVisible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} accessibilityState={{ selected: confirmVisible }} hitSlop={8} style={{ padding: 12 }}>
                    <Icon name={confirmVisible ? 'eye-off-outline' : 'eye-outline'} color={colors.muted} />
                  </Pressable>
                </View>
                <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Gunakan minimal 8 karakter.</T>
                {error ? <T testID="set-password-error" color={colors.bad} style={{ marginTop: 12 }}>{error}</T> : null}
                <View style={{ marginTop: 18 }}><Button testID="set-password-submit" label={busy ? 'Menyimpan...' : 'Simpan Kata Sandi'} disabled={busy} onPress={save} /></View>
              </>
            ) : (
              <>
                <T color={colors.muted}>Sesi verifikasi tidak ditemukan. Masukkan email dan kode reset terbaru dari emailmu.</T>
                <View style={{ marginTop: 16 }}><Button label="Minta kode reset" onPress={() => router.replace('/auth?mode=forgot')} /></View>
              </>
            )}
          </Card>
        </>
      )}
    </Screen>
  );
}
