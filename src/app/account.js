import React from 'react';
import { Redirect, router } from 'expo-router';
import AccountScreen from '../screens/account/AccountScreen.js';
import { useTuturin } from '../providers/TuturinProvider.js';

export default function AccountRoute() {
  const { profile, preferences, goals, progress, streak, vocabulary, signOut, deleteAccount, updateAvatar, removeAvatar, saveDisplayName } = useTuturin();
  if (!profile) return <Redirect href="/home" />;
  return <AccountScreen
        profile={profile}
        preferences={preferences}
        goals={goals}
        progress={progress}
        streak={streak}
        vocabCount={vocabulary.length}
        onBack={() => router.back()}
        onEditPreferences={!profile.role || profile.role === 'learner' ? () => router.push('/onboarding') : undefined}
        onSignOut={signOut}
        onDeleteAccount={deleteAccount}
        onUpdateAvatar={updateAvatar}
        onRemoveAvatar={removeAvatar}
        onSaveDisplayName={saveDisplayName}
        hasBottomNav={profile.role === 'learner'}
      />;
}
