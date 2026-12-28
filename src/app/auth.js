import React from 'react';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { router, useLocalSearchParams } from 'expo-router';
import { useTuturin } from '../providers/TuturinProvider.js';
import AuthScreen from '../screens/auth/AuthScreen.js';

export default function AuthRoute() {
  const { mode } = useLocalSearchParams();
  const { signIn, signInWithGoogle, signUp, resendSignUpConfirmation, resetPassword } = useTuturin();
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
    <AuthScreen
      initialMode={mode === 'register' ? 'register' : 'login'}
      onSignIn={signIn}
      onGoogleSignIn={onGoogleSignIn}
      onSignUp={signUp}
      onResendConfirmation={resendSignUpConfirmation}
      onSignUpConfirmationRequired={(email) => router.push({ pathname: '/confirm-email', params: { email } })}
      onReset={async (email) => {
        await resetPassword(email);
        router.push({ pathname: '/set-password', params: { email } });
      }}
      onBackWelcome={() => router.replace('/welcome')}
    />
  );
}

