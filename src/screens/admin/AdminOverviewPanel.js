import React from 'react';
import { View } from 'react-native';
import { Badge, Card, CardHeader, Icon, T } from '../../components/ui.js';
import { colors } from '../../theme.js';
import RefreshButton from './RefreshButton.js';

export default function AdminOverviewPanel({ dashboard, compact, busy, onRefresh }) {
  const totals = dashboard?.totals;
  const stats = [
    { label: 'Pelajar aktif', value: totals?.active_learners ?? '—', icon: 'people-outline', tone: colors.tealSoft },
    { label: 'Materi terbit', value: totals?.published_lessons ?? '—', icon: 'book-outline', tone: colors.coralSoft },
    { label: 'Materi draf', value: totals?.draft_lessons ?? '—', icon: 'document-outline', tone: colors.yellowSoft },
    { label: 'Rata-rata hasil', value: totals?.average_mastery == null ? '—' : `${totals.average_mastery}%`, icon: 'trending-up-outline', tone: colors.surface },
  ];

  return (
    <>
      <Card>
        <CardHeader testID="admin-overview-heading" icon="stats-chart-outline" title="Ringkasan belajar" subtitle="Gambaran penggunaan dan hasil belajar dari data yang sudah tersimpan." right={<RefreshButton busy={busy} onPress={onRefresh} />} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {stats.map((stat) => (
            <View key={stat.label} style={{ width: compact ? '48%' : '24%', minWidth: 112, flexGrow: 1, padding: 14, borderRadius: 18, backgroundColor: stat.tone }}>
              <Icon name={stat.icon} size={19} color={colors.teal} />
              <T v="h2" style={{ marginTop: 6 }}>{stat.value}</T>
              <T v="caption" color={colors.muted} style={{ marginTop: 2 }}>{stat.label}</T>
            </View>
          ))}
        </View>
        <T v="caption" color={colors.muted} style={{ marginTop: 10 }}>{totals?.completion_records ?? 0} catatan penyelesaian tersimpan.</T>
      </Card>

      <Card>
        <CardHeader icon="people-outline" title="Progres pelajar" subtitle="Maksimal 20 akun, diurutkan dari aktivitas belajar terbaru." />
        {dashboard?.learners?.map((learner) => (
          <View key={learner.id} style={{ paddingVertical: 11, borderTopWidth: 1, borderTopColor: colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <T v="bodyBold" style={{ flex: 1 }}>{learner.display_name || 'Pelajar'}</T>
              <Badge label={learner.active ? 'Aktif' : 'Nonaktif'} tone={learner.active ? 'mint' : 'surface'} />
            </View>
            <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>
              {`${learner.completed_lessons} materi unik selesai · ${learner.average_mastery == null ? 'belum ada nilai' : `rata-rata ${learner.average_mastery}%`}${learner.last_active ? ` · terakhir ${new Date(`${learner.last_active}T12:00:00`).toLocaleDateString('id-ID')}` : ' · belum mulai'}`}
            </T>
          </View>
        ))}
        {!dashboard?.learners?.length ? <T color={colors.muted}>Belum ada akun pelajar.</T> : null}
      </Card>

      <Card>
        <CardHeader icon="analytics-outline" title="Materi yang perlu ditinjau" subtitle="Diurutkan dari rata-rata nilai mastery terendah. Nilai ini berasal dari materi yang sudah diselesaikan." />
        {dashboard?.lessons_to_review?.map((lesson) => (
          <View key={lesson.id} style={{ paddingVertical: 11, borderTopWidth: 1, borderTopColor: colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <T v="bodyBold" style={{ flex: 1 }}>{lesson.title}</T>
              <Badge label={`${lesson.average_mastery}%`} tone={lesson.average_mastery < 60 ? 'coral' : 'yellow'} />
            </View>
            <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>{`${lesson.level} · ${lesson.goal} · ${lesson.completion_records} catatan penyelesaian`}</T>
          </View>
        ))}
        {!dashboard?.lessons_to_review?.length ? <T color={colors.muted}>Belum ada hasil belajar untuk dibandingkan.</T> : null}
      </Card>

      <Card>
        <CardHeader icon="help-circle-outline" title="Langkah latihan yang sering sulit" subtitle="Rata-rata nilai terbaik per langkah, dari minimal dua sesi belajar." />
        {dashboard?.questions_to_review?.map((question) => (
          <View key={`${question.lesson_id}-${question.position}`} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <T v="bodyBold" style={{ flex: 1 }}>{question.lesson_title} · Langkah {question.position + 1}</T>
              <Badge label={`${question.average_score}%`} tone={question.average_score < 60 ? 'coral' : 'yellow'} />
            </View>
            <T style={{ marginTop: 7 }}>{question.en}</T>
            <T v="caption" color={colors.muted} style={{ marginTop: 3 }}>{question.id_text}</T>
            <T v="caption" color={colors.muted} style={{ marginTop: 5 }}>{`${question.responses} sesi tercatat`}</T>
          </View>
        ))}
        {!dashboard?.questions_to_review?.length ? <T color={colors.muted}>Analitik per langkah akan muncul setelah minimal dua sesi menyimpan nilai latihan.</T> : null}
      </Card>
    </>
  );
}
