import React from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, CardHeader, Chip, T } from '../../components/ui.js';
import { LEVELS } from '../../data.js';
import { colors } from '../../theme.js';
import RefreshButton from './RefreshButton.js';

export default function AdminLessonManagerPanel({
  lessons,
  goalCatalog,
  levelFilter,
  setLevelFilter,
  goalFilter,
  setGoalFilter,
  busy,
  onRefresh,
  onEdit,
  onTogglePublished,
  onRemove,
}) {
  const visibleLevels = LEVELS.filter((level) => levelFilter === 'all' || level.id === levelFilter);
  const matchingLessons = lessons.filter((lesson) =>
    (levelFilter === 'all' || lesson.level === levelFilter)
      && (goalFilter === 'all' || lesson.goal === goalFilter));

  return (
    <Card>
      <CardHeader testID="admin-manage-lessons-heading" icon="library-outline" title={`Manajemen materi (${lessons.length})`} subtitle="Saring materi menurut level dan kategori tujuan belajar." right={<RefreshButton busy={busy} onPress={onRefresh} />} />
      <T v="caption" color={colors.muted}>Tingkat kesulitan</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, marginBottom: 14 }}>
        <Chip label="Semua level" selected={levelFilter === 'all'} onPress={() => setLevelFilter('all')} />
        {LEVELS.map((item) => <Chip key={item.id} label={item.label} selected={levelFilter === item.id} onPress={() => setLevelFilter(item.id)} />)}
      </View>
      <T v="caption" color={colors.muted}>Kategori tujuan</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, marginBottom: 12 }}>
        <Chip label="Semua kategori" selected={goalFilter === 'all'} onPress={() => setGoalFilter('all')} />
        {goalCatalog.map((item) => <Chip key={item.id} label={item.label} selected={goalFilter === item.id} onPress={() => setGoalFilter(item.id)} />)}
      </View>

      {visibleLevels.map((levelItem) => {
        const levelLessons = matchingLessons.filter((lesson) => lesson.level === levelItem.id);
        if (!levelLessons.length) return null;
        const visibleGoals = goalCatalog.filter((item) => goalFilter === 'all' || item.id === goalFilter);

        return (
          <View key={levelItem.id} style={{ marginTop: 8 }}>
            <View style={{ paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.tealSoft }}>
              <T v="bodyBold" color={colors.teal}>{`${levelItem.label} · ${levelLessons.length} materi`}</T>
            </View>
            {visibleGoals.map((goalItem) => {
              const categoryLessons = levelLessons.filter((lesson) => lesson.goal === goalItem.id);
              if (!categoryLessons.length) return null;
              return (
                <View key={goalItem.id} style={{ marginTop: 8 }}>
                  <T v="bodyBold" style={{ paddingVertical: 6 }}>{goalItem.label}</T>
                  {categoryLessons.map((lesson) => (
                    <View key={lesson.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <T v="bodyBold" style={{ flex: 1 }}>{lesson.title}</T>
                        <Badge label={lesson.published ? 'Terbit' : 'Draf'} tone={lesson.published ? 'mint' : 'yellow'} />
                      </View>
                      <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>{`${lesson.steps.length} langkah${lesson.content?.vocabulary?.length ? ` · ${lesson.content.vocabulary.length} kosakata` : ''}`}</T>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                        <Button label="Edit" variant="secondary" onPress={() => onEdit(lesson)} />
                        <Button label={lesson.published ? 'Jadikan draf' : 'Terbitkan'} variant="secondary" disabled={busy} onPress={() => onTogglePublished(lesson)} />
                        <Button label="Hapus" variant="ghost" disabled={busy} onPress={() => onRemove(lesson)} />
                      </View>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
        );
      })}
      {lessons.length > 0 && matchingLessons.length === 0 ? <T color={colors.muted} style={{ marginTop: 12 }}>Tidak ada materi untuk filter ini.</T> : null}
      {!lessons.length && !busy ? <T color={colors.muted}>Belum ada pelajaran.</T> : null}
    </Card>
  );
}
