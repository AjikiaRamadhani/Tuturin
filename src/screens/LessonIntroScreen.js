import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { Screen, Title, Card, CardHeader, Button, Badge, Icon, T } from '../components/ui.js';
import { TUTOR_NAME } from '../data.js';
import { colors } from '../theme.js';

export default function LessonIntroScreen({ lesson, onStart, onBack }) {
  return (
    <Screen>
      <Pressable
        testID="back-button"
        onPress={onBack}
        accessibilityRole="button"
        style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingRight: 12, alignSelf: 'flex-start' }}
      >
        <Icon name="chevron-back" size={22} color={colors.primary} />
        <T v="bodyBold" color={colors.primary}>
          Kembali
        </T>
      </Pressable>

      <Title testID="intro-title" style={{ marginTop: 8, marginBottom: 12 }}>
        {lesson.title}
      </Title>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <Badge testID="intro-duration" label={`Sekitar ${lesson.minutes} menit`} tone="surface" icon="time-outline" />
        <Badge label={`${lesson.steps.length} langkah`} tone="mint" icon="list-outline" />
      </View>

      <Card>
        <CardHeader icon="flag-outline" title="Tujuan belajar" subtitle={`Bersama ${TUTOR_NAME}`} />
        {lesson.objectives.map((o, i) => (
          <View key={o} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Icon name="checkmark-circle" size={20} color={colors.teal} />
            <T testID={`intro-objective-${i}`} style={{ flex: 1, marginLeft: 10 }}>
              {o}
            </T>
          </View>
        ))}
      </Card>

      {lesson.content?.explanation ? <Card tone="surface">
        <CardHeader icon="bulb-outline" title="Kenali materinya" />
        <T>{lesson.content.explanation}</T>
      </Card> : null}

      {lesson.content?.vocabulary?.length ? <Card>
        <CardHeader icon="book-outline" title="Kosakata penting" subtitle="Pahami arti dan lihat contoh penggunaannya." />
        {lesson.content.vocabulary.map((item, index) => (
          <View key={`${item.word}-${index}`} style={{ paddingVertical: 10, borderTopWidth: index === 0 ? 0 : 1, borderTopColor: colors.border }}>
            <T v="bodyBold">{item.word}</T>
            <T color={colors.teal} style={{ marginTop: 2 }}>{item.meaning}</T>
            <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>{item.example}</T>
          </View>
        ))}
      </Card> : null}

      {lesson.content?.dialogue?.length ? <Card>
        <CardHeader icon="chatbubbles-outline" title="Contoh dialog" subtitle="Baca dialog dan perhatikan cara frasa digunakan." />
        {lesson.content.dialogue.map((line, index) => (
          <View key={`${line.speaker}-${index}`} style={{ paddingVertical: 10, borderTopWidth: index === 0 ? 0 : 1, borderTopColor: colors.border }}>
            <T v="caption" color={colors.primary}>{line.speaker === 'A' ? 'Pembicara A' : line.speaker === 'B' ? 'Pembicara B' : line.speaker}</T>
            <T v="bodyBold" style={{ marginTop: 3 }}>{line.en}</T>
            <T v="caption" color={colors.muted} style={{ marginTop: 2 }}>{line.id}</T>
          </View>
        ))}
      </Card> : null}

      <Card tone="surface">
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T color={colors.muted} style={{ flex: 1, paddingRight: 8 }}>
            {`${TUTOR_NAME} menemanimu memahami arti, menyusun kata, dan mengucapkan frasa. Kamu mendapat umpan balik setelah setiap jawaban.`}
          </T>
          <Image source={require('../../assets/nala-study.jpg')} resizeMode="contain" accessibilityLabel="Nala siap membantu latihan" style={{ width: 76, height: 76, borderRadius: 18, backgroundColor: '#FFFFFF' }} />
        </View>
      </Card>

      <Button testID="intro-start" label="Mulai Pelajaran" iconRight="arrow-forward" onPress={onStart} />
    </Screen>
  );
}
