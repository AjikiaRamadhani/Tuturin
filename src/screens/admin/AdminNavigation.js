import React from 'react';
import { Pressable, View } from 'react-native';
import { Icon, T } from '../../components/ui.js';
import { colors } from '../../theme.js';

const ITEMS = [
  { id: 'overview', testID: 'admin-tab-overview', label: 'Ringkasan', icon: 'stats-chart-outline' },
  { id: 'lesson-create', testID: 'admin-tab-create-lesson', label: 'Buat materi', icon: 'add-circle-outline' },
  { id: 'lesson-manage', testID: 'admin-tab-manage-lessons', label: 'Manajemen materi', icon: 'library-outline' },
  { id: 'goals', testID: 'admin-tab-goals', label: 'Tujuan belajar', icon: 'flag-outline' },
  { id: 'users', testID: 'admin-tab-users', label: 'Pengguna', icon: 'people-outline' },
];

function NavigationItem({ item, selected, vertical, onSelect, showLabel = true }) {
  const active = selected === item.id;
  return (
    <Pressable
      testID={item.testID}
      onPress={() => onSelect(item.id)}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => ({
        minHeight: vertical ? 46 : 42,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: vertical && !showLabel ? 'center' : 'flex-start',
        paddingHorizontal: vertical ? (showLabel ? 12 : 0) : 14,
        paddingVertical: 9,
        borderRadius: 14,
        backgroundColor: active ? colors.coralSoft : 'transparent',
        opacity: pressed ? 0.78 : 1,
        flexGrow: vertical ? 0 : 1,
      })}
    >
      <Icon name={item.icon} size={19} color={active ? colors.primary : colors.muted} />
      {showLabel ? (
        <T v="label" color={active ? colors.primary : colors.text} style={{ marginLeft: 10, flexShrink: 1 }}>
          {item.label}
        </T>
      ) : null}
      {active && vertical && showLabel ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary, marginLeft: 'auto' }} /> : null}
    </Pressable>
  );
}

export default function AdminNavigation({ selected, onSelect, vertical, expanded, onToggle }) {
  const current = ITEMS.find((item) => item.id === selected) || ITEMS[0];
  const toggle = (
    <Pressable
      testID="admin-menu-toggle"
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={expanded ? 'Tutup menu admin' : 'Buka menu admin'}
      accessibilityState={{ expanded }}
      style={({ pressed }) => ({
        minHeight: 46,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: vertical && !expanded ? 'center' : 'flex-start',
        paddingHorizontal: vertical && !expanded ? 0 : 12,
        borderRadius: 14,
        backgroundColor: colors.surfaceHigh,
        opacity: pressed ? 0.78 : 1,
      })}
    >
      <Icon name={expanded ? 'close' : 'menu'} size={20} color={colors.primary} />
      {expanded || !vertical ? (
        <>
          <T v="label" color={colors.text} style={{ marginLeft: 10, flex: 1 }}>
            {vertical ? 'MENU ADMIN' : current.label}
          </T>
          {!vertical ? <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} /> : null}
        </>
      ) : null}
    </Pressable>
  );

  if (!vertical) {
    return (
      <View style={{ marginBottom: 14 }}>
        {toggle}
        {expanded ? (
          <View style={{ marginTop: 8, padding: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card, gap: 4 }}>
            {ITEMS.map((item) => (
              <NavigationItem key={item.id} item={item} selected={selected} onSelect={onSelect} vertical />
            ))}
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View style={{ width: expanded ? 216 : 64, flexShrink: 0, padding: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 20, backgroundColor: colors.card }}>
      {toggle}
      <View style={{ marginTop: 10, gap: 4 }}>
        {ITEMS.map((item) => (
          <NavigationItem key={item.id} item={item} selected={selected} onSelect={onSelect} vertical showLabel={expanded} />
        ))}
      </View>
    </View>
  );
}
