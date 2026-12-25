import React from 'react';
import { View } from 'react-native';
import { Card, Button, Icon, Title, T } from '../../components/ui.js';
import { colors } from '../../theme.js';

export default function AdminHeader({ profile, compact, onOpenAccount, onSignOut }) {
  return (
    <Card tone="coralSoft" style={{ padding: compact ? 18 : 24, borderRadius: 24, marginBottom: 2 }}>
      <View style={{ flexDirection: compact ? 'column' : 'row', justifyContent: 'space-between', alignItems: compact ? 'stretch' : 'center', gap: 16 }}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="shield-checkmark-outline" size={21} color="#FFFFFF" />
            </View>
            <View>
              <T v="label" color={colors.primary}>TUTURIN • ADMIN</T>
              <T v="caption" color={colors.muted}>Pusat kendali pembelajaran</T>
            </View>
          </View>
          <Title testID="admin-title" style={{ marginTop: 16 }}>Hai, {profile.display_name || 'Admin'}!</Title>
          <T color={colors.muted} style={{ marginTop: 3 }}>{profile.email}</T>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button label="Akun" variant="secondary" icon="person-outline" onPress={onOpenAccount} />
          <Button label="Keluar" variant="ghost" icon="log-out-outline" onPress={onSignOut} />
        </View>
      </View>
    </Card>
  );
}
