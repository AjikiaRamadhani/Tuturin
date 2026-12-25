import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Button, Card, CardHeader, Icon, T } from '../../components/ui.js';
import { colors, fonts } from '../../theme.js';

export default function AdminUsersPanel({ users, profile, busy, onUpdateUser }) {
  const [search, setSearch] = useState('');
  const normalizedSearch = search.trim().toLocaleLowerCase('id-ID');
  const filteredUsers = normalizedSearch
    ? users.filter((user) => `${user.display_name || ''} ${user.email || ''} ${user.role || ''}`.toLocaleLowerCase('id-ID').includes(normalizedSearch))
    : users;
  const activeAdmins = users.filter((user) => user.role === 'admin' && user.active).length;

  return (
    <Card>
      <CardHeader testID="admin-users-heading" icon="people-outline" title={`Pengguna (${users.length})`} subtitle="Cari akun, lalu atur akses berdasarkan role dan status." />
      <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, paddingHorizontal: 12, marginBottom: 8 }}>
        <Icon name="search-outline" size={20} color={colors.muted} />
        <TextInput
          testID="admin-user-search"
          value={search}
          onChangeText={setSearch}
          placeholder="Cari nama, email, atau role"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          style={{ flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15, paddingVertical: 13, paddingHorizontal: 10 }}
        />
        {search ? <Button label="Hapus" variant="ghost" onPress={() => setSearch('')} /> : null}
      </View>
      <T testID="admin-users-result-count" v="caption" color={colors.muted} style={{ marginBottom: 4 }}>
        {`Menampilkan ${filteredUsers.length} dari ${users.length} akun`}
      </T>
      {filteredUsers.map((user) => (
        <View key={user.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
          <T v="bodyBold">{user.display_name || user.email}</T>
          <T v="caption" color={colors.muted} style={{ marginTop: 3 }}>{user.email}</T>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Button
              label={user.role === 'admin' ? 'Admin' : 'Jadikan admin'}
              variant={user.role === 'admin' ? 'primary' : 'secondary'}
              disabled={busy || user.id === profile.id || (user.role === 'admin' && activeAdmins <= 1)}
              onPress={() => onUpdateUser(user, { role: user.role === 'admin' ? 'learner' : 'admin' })}
            />
            <Button
              label={user.active ? 'Nonaktifkan' : 'Aktifkan'}
              variant="secondary"
              disabled={busy || user.id === profile.id || (user.role === 'admin' && user.active && activeAdmins <= 1)}
              onPress={() => onUpdateUser(user, { active: !user.active })}
            />
          </View>
        </View>
      ))}
      {filteredUsers.length === 0 ? (
        <T testID="admin-users-empty" color={colors.muted} style={{ paddingVertical: 18, textAlign: 'center' }}>
          {users.length ? 'Tidak ada pengguna yang cocok dengan pencarian.' : 'Belum ada pengguna terdaftar.'}
        </T>
      ) : null}
    </Card>
  );
}
