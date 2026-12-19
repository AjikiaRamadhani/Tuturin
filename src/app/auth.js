import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTuturin } from '../providers/TuturinProvider.js';
import AuthScreen from '../screens/auth/AuthScreen.js';

export default function AuthRoute() {
  const { mode } = useLocalSearchParams();
  const { signIn, signUp, resendSignUpConfirmation, resetPassword } = useTuturin();
  return (
    <AuthScreen
      initialMode={mode === 'register' ? 'register' : 'login'}
      onSignIn={signIn}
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

