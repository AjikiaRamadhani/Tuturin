import React from 'react';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import WelcomeScreen from '../screens/WelcomeScreen.js';
import { useTuturin } from '../providers/TuturinProvider.js';

export default function WelcomeRoute() {
  const { signInWithGoogle } = useTuturin();
  const redirectTo = Platform.OS === 'web'
    ? `${window.location.origin}/auth-callback`
    : Linking.createURL('/auth-callback');

  const onGoogleSignIn = async () => {
    if (Platform.OS === 'web') {
      await signInWithGoogle({ redirectTo, native: false });
      return;
    }

    const { url } = await signInWithGoogle({ redirectTo, native: true });
    if (!url) throw new Error('Supabase tidak menghasilkan URL login Google.');
    await WebBrowser.openAuthSessionAsync(url, redirectTo);
  };

  return (
    <WelcomeScreen
      onLogin={() => router.push('/auth')}
      onRegister={() => router.push({ pathname: '/auth', params: { mode: 'register' } })}
      onGoogleSignIn={onGoogleSignIn}
    />
  );
}
