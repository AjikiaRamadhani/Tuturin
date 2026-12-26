import React from 'react';
import { Pressable, View } from 'react-native';
import { Card, Icon, T } from '../../components/ui.js';
import { hintFor } from '../../domain/logic.js';
import { colors } from '../../theme.js';
import { NalaBubble, UserBubble } from './LessonPresentation.js';

export function LessonPromptCard({ step, exerciseType, hintOpen, setHintOpen, saved, onToggleVocab }) {
  return (
      <Card tone="teal">
        {exerciseType === 'speak' ? (
          <>
            <T v="h1" testID="target-sentence" color="#FFFFFF">{step.en}</T>
            <T testID="target-translation" color="rgba(255,255,255,0.88)" style={{ marginTop: 10 }}>{step.id}</T>
          </>
        ) : (
          <>
            <T v="caption" color="rgba(255,255,255,0.78)">{exerciseType === 'choose' ? 'PILIH TERJEMAHAN YANG TEPAT' : 'SUSUN KATA MENJADI KALIMAT'}</T>
            <T v="h1" testID="target-translation" color="#FFFFFF" style={{ marginTop: 8 }}>{step.id}</T>
          </>
        )}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          <Pressable
            testID="hint-button"
            onPress={() => setHintOpen((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel="Petunjuk"
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 }}
          >
            <Icon name="bulb-outline" size={18} color="#FFFFFF" />
            <T v="label" color="#FFFFFF" style={{ marginLeft: 6 }}>
              Petunjuk
            </T>
          </Pressable>
          <Pressable
            testID="save-vocab-button"
            onPress={() => onToggleVocab(step)}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Hapus dari kosakata' : 'Simpan ke kosakata'}
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 }}
          >
            <Icon name={saved ? 'bookmark' : 'bookmark-outline'} size={18} color="#FFFFFF" />
            <T v="label" color="#FFFFFF" testID="save-vocab-label" style={{ marginLeft: 6 }}>
              {saved ? 'Tersimpan' : 'Simpan'}
            </T>
          </Pressable>
        </View>
        {hintOpen ? (
          <View style={{ marginTop: 12, backgroundColor: colors.yellowSoft, borderRadius: 16, padding: 12 }}>
            <T testID="hint-text" color={colors.onYellow}>
              {hintFor(step)}
            </T>
          </View>
        ) : null}
      </Card>
  );
}

export function LessonChatHistory({ chat }) {
  return (
      <View style={{ marginBottom: 6 }}>
        {chat.map((m, i) =>
          m.role === 'nala' ? (
            <NalaBubble
              key={`n${i}`}
              text={m.text}
              testID={i === chat.length - 1 ? 'nala-latest' : `nala-message-${i}`}
            />
          ) : (
            <UserBubble key={`u${i}`} text={m.text} score={m.score} exerciseType={m.exerciseType} testID={`user-message-${i}`} />
          )
        )}
      </View>
  );
}
