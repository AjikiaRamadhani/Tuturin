import React, { useState } from 'react';
import { TextInput, View, Pressable } from 'react-native';
import { Screen, Title, Card, Button, Brand, Icon, T } from '../../components/ui.js';
import { colors, fonts } from '../../theme.js';
import { useAuthForm } from './useAuthForm.js';
export { validateAuth } from './authValidation.js';

function Field({ label, testID, value, onChangeText, secure, placeholder, keyboardType }) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      <T v="label" color={colors.muted} style={{ marginBottom: 6 }}>
        {label}
      </T>
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1.5, borderColor: focused ? colors.primary : colors.border,
        borderRadius: 20, backgroundColor: focused ? '#FFFFFF' : colors.surface,
      }}>
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor="#8A7172"
          selectionColor={colors.primary} cursorColor={colors.primary}
          secureTextEntry={!!secure && !visible}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType={keyboardType}
          style={{
            flex: 1, paddingVertical: 14, paddingLeft: 16, paddingRight: secure ? 4 : 16,
            fontSize: 16, fontFamily: fonts.regular, color: colors.text,
          }}
        />
        {secure ? (
          <Pressable
            testID={`${testID}-visibility`}
            onPress={() => setVisible((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            accessibilityState={{ selected: visible }}
            hitSlop={8}
            style={{ paddingHorizontal: 14, paddingVertical: 12 }}
          >
            <Icon name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// Props: onSignIn(email, pw), onSignUp(email, pw, name) -> { needsConfirmation }, onReset(email)
export default function AuthScreen({ onSignIn, onGoogleSignIn, onSignUp, onResendConfirmation, onSignUpConfirmationRequired, onReset, initialMode = 'login', onBackWelcome }) {
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const {
    mode, name, setName, email, setEmail, password, setPassword,
    error, info, confirmationEmail, busy, switchMode, submit, resendConfirmation,
  } = useAuthForm({ onSignIn, onSignUp, onResendConfirmation, onSignUpConfirmationRequired, onReset, initialMode });
  const titles = { login: 'Masuk ke Tuturin', register: 'Buat akun Tuturin', forgot: 'Lupa password' };
  const labels = { login: 'Masuk', register: 'Daftar', forgot: 'Kirim Kode' };
  const continueWithGoogle = async () => {
    if (!onGoogleSignIn) return;
    setGoogleBusy(true);
    setGoogleError('');
    try {
      await onGoogleSignIn();
    } catch (e) {
      setGoogleError(e.message || 'Login Google gagal.');
    } finally {
      setGoogleBusy(false);
    }
  };
  return (
    <Screen>
      <Brand />
      <Title testID="auth-title" style={{ marginTop: 24, marginBottom: 8 }}>
        {titles[mode]}
      </Title>
      <T color={colors.muted} style={{ marginBottom: 20 }}>
        {mode === 'forgot'
          ? 'Masukkan email akunmu. Kami kirim kode verifikasi 6 digit untuk mengatur ulang kata sandi.'
          : 'Belajar berbicara bahasa Inggris bersama Nala. Progresmu tersimpan di akunmu.'}
      </T>

      <Card>
        {mode === 'register' ? <Field label="Nama" testID="auth-name" value={name} onChangeText={setName} placeholder="Nama panggilanmu" /> : null}
        <Field label="Email" testID="auth-email" value={email} onChangeText={setEmail} placeholder="nama@email.com" keyboardType="email-address" />
        {mode !== 'forgot' ? (
          <Field
            label="Password"
            testID="auth-password"
            value={password}
            onChangeText={setPassword}
            secure
            placeholder={mode === 'register' ? 'Minimal 8 karakter' : 'Password'}
          />
        ) : null}

        {error ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.badBg, borderRadius: 16, padding: 12, marginBottom: 14 }}>
            <Icon name="close-circle" size={20} color={colors.bad} />
            <T testID="auth-error" color={colors.bad} style={{ flex: 1, marginLeft: 10 }}>
              {error}
            </T>
          </View>
        ) : null}
        {info ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.tealSoft, borderRadius: 16, padding: 12, marginBottom: 14 }}>
            <Icon name="information-circle-outline" size={20} color={colors.teal} />
            <T testID="auth-info" color={colors.teal} style={{ flex: 1, marginLeft: 10 }}>
              {info}
            </T>
          </View>
        ) : null}

        <Button testID="auth-submit" label={busy ? 'Memproses...' : labels[mode]} disabled={busy} iconRight="arrow-forward" onPress={submit} />
        {mode !== 'forgot' && onGoogleSignIn ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 14 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              <T v="caption" color={colors.muted} style={{ marginHorizontal: 10 }}>atau</T>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            </View>
            {googleError ? (
              <T testID="auth-google-error" color={colors.bad} style={{ marginBottom: 10 }}>
                {googleError}
              </T>
            ) : null}
            <Pressable
              testID="auth-google"
              disabled={googleBusy}
              accessibilityRole="button"
              onPress={continueWithGoogle}
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                borderWidth: 1.5, borderColor: colors.border, borderRadius: 20,
                paddingVertical: 13, opacity: googleBusy ? 0.6 : 1,
              }}
            >
              <Icon name="logo-google" size={20} color={colors.text} />
              <T v="bodyBold" style={{ marginLeft: 10 }}>
                {googleBusy ? 'Membuka Google...' : 'Lanjutkan dengan Google'}
              </T>
            </Pressable>
          </>
        ) : null}
      </Card>

      {mode === 'login' ? (
        <Pressable testID="auth-forgot" onPress={() => switchMode('forgot')} accessibilityRole="button" style={{ padding: 12, alignItems: 'center' }}>
          <T v="bodyBold" color={colors.primary}>
            Lupa password?
          </T>
        </Pressable>
      ) : null}
      {mode === 'login' && confirmationEmail && onResendConfirmation ? (
        <Pressable testID="auth-resend-confirmation" onPress={resendConfirmation} disabled={busy} accessibilityRole="button" style={{ padding: 12, alignItems: 'center', opacity: busy ? 0.5 : 1 }}>
          <T v="bodyBold" color={colors.primary}>{busy ? 'Mengirim ulang...' : 'Kirim ulang konfirmasi email'}</T>
        </Pressable>
      ) : null}
      <Pressable
        testID="auth-switch"
        onPress={() => switchMode(mode === 'login' ? 'register' : 'login')}
        accessibilityRole="button"
        style={{ padding: 12, alignItems: 'center' }}
      >
        <T v="bodyBold" color={colors.primary}>
          {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
        </T>
      </Pressable>
      {onBackWelcome ? (
        <Pressable onPress={onBackWelcome} accessibilityRole="button" style={{ padding: 10, alignItems: 'center' }}>
          <T v="caption" color={colors.muted}>Kembali ke halaman awal</T>
        </Pressable>
      ) : null}
    </Screen>
  );
}
