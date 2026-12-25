import React from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, CardHeader, T } from '../../components/ui.js';
import { colors } from '../../theme.js';
import AdminTextField from './AdminTextField.js';
import RefreshButton from './RefreshButton.js';

export default function AdminGoalsPanel({
  goalId,
  setGoalId,
  goalLabel,
  setGoalLabel,
  editingGoal,
  goalCatalog,
  busy,
  focusedInput,
  setFocusedInput,
  onSave,
  onCancel,
  onEdit,
  onToggleActive,
  onRefresh,
}) {
  const activeGoalCount = goalCatalog.filter((item) => item.active).length;

  return (
    <>
      <Card>
        <CardHeader icon={editingGoal ? 'create-outline' : 'add-circle-outline'} title={editingGoal ? 'Ubah tujuan belajar' : 'Tambah tujuan belajar'} subtitle="Tujuan aktif muncul di pilihan onboarding dan bisa dipakai untuk materi." />
        <AdminTextField label="ID tujuan (unik, huruf kecil dan tanda hubung)" value={goalId} onChangeText={setGoalId} focusKey="goal-id" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder="contoh: komunikasi-kampus" autoCapitalize="none" editable={!editingGoal} />
        <AdminTextField label="Nama tujuan yang dilihat pelajar" value={goalLabel} onChangeText={setGoalLabel} focusKey="goal-label" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder="contoh: Komunikasi di kampus" />
        <View style={{ marginTop: 14 }}><Button label={busy ? 'Menyimpan…' : editingGoal ? 'Simpan perubahan' : 'Tambah tujuan'} disabled={busy} onPress={onSave} /></View>
        {editingGoal ? <View style={{ marginTop: 8 }}><Button label="Batal mengedit" variant="secondary" disabled={busy} onPress={onCancel} /></View> : null}
      </Card>
      <Card>
        <CardHeader testID="admin-goals-heading" icon="flag-outline" title={`Daftar tujuan (${goalCatalog.length})`} subtitle="Nonaktifkan tujuan lama untuk menyembunyikannya dari pilihan pelajar. Data materi yang sudah memakai tujuan itu tetap aman." right={<RefreshButton busy={busy} onPress={onRefresh} />} />
        {goalCatalog.map((item) => (
          <View key={item.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flex: 1 }}><T v="bodyBold">{item.label}</T><T v="caption" color={colors.muted} style={{ marginTop: 3 }}>{item.id}</T></View>
              <Badge label={item.active ? 'Aktif' : 'Nonaktif'} tone={item.active ? 'mint' : 'surface'} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              <Button label="Edit nama" variant="secondary" disabled={busy} onPress={() => onEdit(item)} />
              <Button label={item.active ? 'Nonaktifkan' : 'Aktifkan'} variant="secondary" disabled={busy || (item.active && activeGoalCount <= 1)} onPress={() => onToggleActive(item)} />
            </View>
          </View>
        ))}
      </Card>
    </>
  );
}
