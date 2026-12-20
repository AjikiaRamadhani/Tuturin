import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { Screen, Title, Card, Badge, Icon, ProgressBar, T } from '../components/ui.js';
import { GOALS, LEVELS } from '../data.js';
import { colors } from '../theme.js';

export default function TrainingScreen({ lessons, progress, goals = GOALS, onOpenLesson }) {
  const goal = goals.find((item) => lessons[0]?.goal === item.id) || GOALS.find((item) => lessons[0]?.goal === item.id);
  const activeLessons = lessons.filter((lesson) => lesson.pathStatus !== 'skipped');
  const doneCount = activeLessons.filter((lesson) => lesson.pathStatus === 'completed').length;
  const percent = activeLessons.length ? doneCount / activeLessons.length : 0;

  const renderLesson = (lesson) => {
    const isLocked = lesson.pathStatus === 'locked' || lesson.pathStatus === 'skipped';
    const isComplete = lesson.pathStatus === 'completed';
    const isCurrent = lesson.pathStatus === 'current';
    const doneToday = progress.completed.includes(lesson.id);
    const level = LEVELS.find((item) => item.id === lesson.level);

    return (
      <Pressable
        testID={`training-lesson-${lesson.id}`}
        onPress={isLocked ? undefined : () => onOpenLesson(lesson.id)}
        accessibilityRole="button"
        accessibilityState={{ disabled: isLocked }}
        style={({ pressed }) => ({ width: '100%', opacity: isLocked ? 0.62 : pressed ? 0.84 : 1 })}
      >
        <Card tone={isCurrent ? 'coralSoft' : isComplete ? 'tealSoft' : 'default'} style={{ marginBottom: 0, padding: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, paddingRight: 4 }}>
              <T v="caption" color={isCurrent ? colors.primary : colors.muted}>{level?.label || 'Materi'}</T>
              <T v="bodyBold" style={{ marginTop: 3 }}>{lesson.title}</T>
              <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>
                {`${lesson.steps.length} frasa · ${lesson.minutes} mnt`}
              </T>
            </View>
            <Icon
              name={isLocked ? 'lock-closed-outline' : isComplete ? 'checkmark-circle' : 'play-circle'}
              size={21}
              color={isComplete ? colors.teal : isCurrent ? colors.primary : colors.muted}
            />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            <Badge
              label={lesson.pathStatus === 'skipped' ? 'Lewati sesuai level' : isComplete ? 'Selesai' : isCurrent ? 'Mulai di sini' : 'Selesaikan sebelumnya'}
              tone={isComplete ? 'mint' : isCurrent ? 'coral' : 'surface'}
            />
            {doneToday ? <Badge label="Hari ini" tone="yellow" /> : null}
          </View>
        </Card>
      </Pressable>
    );
  };

  return (
    <Screen hasBottomNav>
      <Title testID="training-title">Jalur Belajar</Title>
      <T color={colors.muted} style={{ marginTop: 5, marginBottom: 16 }}>
        Ikuti langkahnya satu per satu. Materi berikutnya terbuka setelah kamu menyelesaikan yang aktif.
      </T>

      <Card style={{ overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Badge label="KURSUS AKTIF" tone="coral" icon="map-outline" />
            <T v="h2" style={{ marginTop: 10 }}>{goal ? goal.label : 'Materi belajar'}</T>
            <T color={colors.muted} style={{ marginTop: 3 }}>{`${doneCount} dari ${activeLessons.length} pelajaran selesai`}</T>
          </View>
          <Image source={require('../../assets/nala-study.jpg')} resizeMode="contain" accessibilityLabel="Nala menyemangati jalur belajarmu" style={{ width: 78, height: 78, borderRadius: 18, backgroundColor: '#FFFFFF' }} />
        </View>
        <View style={{ marginTop: 14 }}>
          <ProgressBar value={percent} testID="training-progress-bar" />
        </View>
      </Card>

      {lessons.length === 0 ? (
        <Card tone="surface">
          <Icon name="book-outline" size={26} color={colors.teal} />
          <T v="h3" style={{ marginTop: 10 }}>Jalur belum tersedia</T>
          <T testID="training-empty" color={colors.muted} style={{ marginTop: 4 }}>
            Belum ada materi untuk pilihan tujuan dan levelmu.
          </T>
        </Card>
      ) : (
        <View style={{ marginTop: 4, paddingBottom: 8 }}>
          <View pointerEvents="none" style={{ position: 'absolute', top: 18, bottom: 32, left: '50%', width: 4, marginLeft: -2, borderRadius: 2, backgroundColor: colors.border }} />
          {lessons.map((lesson, index) => {
            const left = index % 2 === 0;
            const isLocked = lesson.pathStatus === 'locked' || lesson.pathStatus === 'skipped';
            const isComplete = lesson.pathStatus === 'completed';
            const isCurrent = lesson.pathStatus === 'current';
            return (
              <View key={lesson.id} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
                <View style={{ flex: 1, alignItems: 'stretch', paddingRight: left ? 6 : 0 }}>
                  {left ? renderLesson(lesson) : null}
                </View>
                <View style={{ width: 48, alignItems: 'center', zIndex: 1 }}>
                  <View style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 3, borderColor: isCurrent ? colors.primary : isComplete ? colors.teal : colors.border, backgroundColor: isCurrent ? colors.primary : isComplete ? colors.teal : '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={isLocked ? 'lock-closed' : isComplete ? 'checkmark' : 'star'} size={18} color={isCurrent || isComplete ? '#FFFFFF' : colors.muted} />
                  </View>
                </View>
                <View style={{ flex: 1, alignItems: 'stretch', paddingLeft: left ? 0 : 6 }}>
                  {!left ? renderLesson(lesson) : null}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
