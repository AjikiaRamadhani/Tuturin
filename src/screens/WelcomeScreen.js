import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, View } from 'react-native';
import { Screen, Brand, Button, Icon, T } from '../components/ui.js';
import { colors, fonts } from '../theme.js';

const useNativeDriver = Platform.OS !== 'web';

export default function WelcomeScreen({ onLogin, onRegister, onGoogleSignIn }) {
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const heroOpacity = useMemo(() => new Animated.Value(0), []);
  const heroLift = useMemo(() => new Animated.Value(22), []);
  const logoScale = useMemo(() => new Animated.Value(0.84), []);
  const copyOpacity = useMemo(() => new Animated.Value(0), []);
  const copyLift = useMemo(() => new Animated.Value(12), []);
  const actionsOpacity = useMemo(() => new Animated.Value(0), []);
  const actionsLift = useMemo(() => new Animated.Value(12), []);
  useEffect(() => {
    const hero = Animated.parallel([
      Animated.timing(heroOpacity, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver }),
      Animated.timing(heroLift, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver }),
      Animated.spring(logoScale, { toValue: 1, damping: 13, stiffness: 125, mass: 0.8, useNativeDriver }),
    ]);
    const copy = Animated.parallel([
      Animated.timing(copyOpacity, { toValue: 1, duration: 280, easing: Easing.out(Easing.ease), useNativeDriver }),
      Animated.timing(copyLift, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver }),
    ]);
    const actions = Animated.parallel([
      Animated.timing(actionsOpacity, { toValue: 1, duration: 280, easing: Easing.out(Easing.ease), useNativeDriver }),
      Animated.timing(actionsLift, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver }),
    ]);
    const entrance = Animated.sequence([
      hero,
      Animated.delay(60),
      copy,
      Animated.delay(40),
      actions,
    ]);
    entrance.start();
    return () => {
      entrance.stop();
    };
  }, [actionsOpacity, actionsLift, copyOpacity, copyLift, heroOpacity, heroLift, logoScale]);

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
      <Animated.View style={{ alignItems: 'center', marginTop: 24, opacity: heroOpacity, transform: [{ translateY: heroLift }] }}>
        <Animated.View style={{
          width: 202,
          height: 202,
          borderRadius: 32,
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: logoScale }],
        }}>
          <Image
            source={require('../../assets/nala-welcome.jpg')}
            accessibilityLabel="Nala menyambutmu belajar"
            resizeMode="contain"
            style={{ width: 194, height: 194, borderRadius: 28 }}
          />
        </Animated.View>
        <Animated.View style={{ alignItems: 'center', opacity: copyOpacity, transform: [{ translateY: copyLift }] }}>
          <T v="caption" color={colors.teal} style={{ marginTop: 20, letterSpacing: 1.2 }}>LATIHAN BICARA BAHASA INGGRIS</T>
          <T style={{ fontFamily: fonts.extrabold, fontSize: 32, lineHeight: 40, textAlign: 'center', marginTop: 8 }}>
            Sedikit demi sedikit, makin lancar.
          </T>
          <T color={colors.muted} style={{ textAlign: 'center', marginTop: 12, maxWidth: 340 }}>
            Latihan ngobrol singkat bareng Nala. Mulai dari levelmu, lalu kumpulkan progres setiap hari.
          </T>
        </Animated.View>
      </Animated.View>

      <Animated.View style={{ marginTop: 24, gap: 12, opacity: actionsOpacity, transform: [{ translateY: actionsLift }] }}>
        <Button testID="welcome-login" label="Masuk" iconRight="arrow-forward" onPress={onLogin} />
        <Button testID="welcome-register" label="Buat akun baru" variant="secondary" onPress={onRegister} />
        {onGoogleSignIn ? (
          <View style={{ marginTop: 22, alignItems: 'center' }}>
            {googleError ? (
              <T testID="welcome-google-error" color={colors.bad} style={{ marginBottom: 10, textAlign: 'center' }}>
                {googleError}
              </T>
            ) : null}
            <Pressable
              testID="welcome-google"
              disabled={googleBusy}
              accessibilityRole="button"
              onPress={continueWithGoogle}
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                width: '100%', borderWidth: 1.5, borderColor: colors.border,
                borderRadius: 20, paddingVertical: 13, backgroundColor: '#FFFFFF',
                opacity: googleBusy ? 0.6 : 1,
              }}
            >
              <Icon name="logo-google" size={20} color={colors.text} />
              <T v="bodyBold" style={{ marginLeft: 10 }}>
                {googleBusy ? 'Membuka Google...' : 'Lanjutkan dengan Google'}
              </T>
            </Pressable>
          </View>
        ) : null}
      </Animated.View>
    </Screen>
  );
}
