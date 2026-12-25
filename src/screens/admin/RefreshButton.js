import React from 'react';
import { Pressable } from 'react-native';
import { Icon } from '../../components/ui.js';
import { colors } from '../../theme.js';

export default function RefreshButton({ busy, onPress }) {
  return (
    <Pressable
      testID="admin-refresh"
      accessibilityRole="button"
      accessibilityLabel="Muat ulang data"
      accessibilityState={{ disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 15,
        backgroundColor: colors.tealSoft,
        borderWidth: 1,
        borderColor: 'rgba(0,107,95,0.2)',
        opacity: busy ? 0.45 : pressed ? 0.72 : 1,
      })}
    >
      <Icon name="refresh-outline" size={21} color={colors.teal} />
    </Pressable>
  );
}
