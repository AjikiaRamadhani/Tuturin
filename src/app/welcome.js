import React from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import WelcomeScreen from '../screens/WelcomeScreen.js';
import { useTuturin } from '../providers/TuturinProvider.js';

export default function WelcomeRoute() {
  const { signInWithGoogle, completeGoogleRedirect } = useTuturin();
  const redirectTo = Platform.OS === 'web'
    ? `${window.location.origin}/auth-callback`
    : 'tuturin://auth-callback';

  const onGoogleSignIn = async () => {
    if (Platform.OS === 'web') {
      await signInWithGoogle({ redirectTo, native: false });
      return;
    }

    const { url } = await signInWithGoogle({ redirectTo, native: true });
    if (!url) throw new Error('Supabase tidak menghasilkan URL login Google.');
    const result = await WebBrowser.openAuthSessionAsync(url, redirectTo);
    if (result.type !== 'success' || !result.url) return;
    await completeGoogleRedirect(result.url);
    router.replace('/');
  };

  return (
    <WelcomeScreen
      onLogin={() => router.push('/auth')}
      onRegister={() => router.push({ pathname: '/auth', params: { mode: 'register' } })}
      onGoogleSignIn={onGoogleSignIn}
    />
  );
}
