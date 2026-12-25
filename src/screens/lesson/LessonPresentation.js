import React from 'react';
import { Image, Pressable, TextInput, View } from 'react-native';
import { Card, CardHeader, Button, Badge, Icon, T } from '../../components/ui.js';
import { TUTOR_NAME } from '../../data.js';
import { colors, fonts } from '../../theme.js';

export function messageForError(code) {
  switch (code) {
    case 'unavailable': return 'Input suara tidak tersedia di sini (misalnya di Expo Go). Gunakan Mode Simulasi di bawah.';
    case 'not-allowed': return 'Izin mikrofon ditolak. Aktifkan izin di pengaturan, atau gunakan Mode Simulasi di bawah.';
    case 'no-speech': return 'Suara tidak terdeteksi. Coba lagi.';
    case 'network': return 'Pengenalan suara butuh koneksi internet. Periksa koneksi, atau gunakan Mode Simulasi.';
    default: return 'Terjadi masalah pada input suara. Coba lagi atau gunakan Mode Simulasi.';
  }
}

export function labelForScore(score) {
  if (score >= 90) return 'Transkrip sangat cocok.';
  if (score >= 60) return 'Transkrip cukup cocok.';
  return 'Coba cocokkan transkripnya lagi.';
}

export function ringColor(score) {
  if (score >= 90) return colors.teal;
  if (score >= 60) return colors.yellow;
  return colors.coral;
}

export function Stat({ label, value, testID, bg, fg }) {
  return (
    <View style={{ flex: 1, backgroundColor: bg, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center' }}>
      <T v="h2" testID={testID} color={fg}>{value}</T>
      <T v="caption" color={fg} style={{ marginTop: 2, textAlign: 'center' }}>{label}</T>
    </View>
  );
}

export function NalaBubble({ text, testID }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 }}>
      <View style={{ width: 48, height: 48, borderRadius: 16, overflow: 'hidden', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={require('../../../assets/nala-listening.jpg')} resizeMode="contain" accessibilityLabel="Nala mendengarkan" style={{ width: 48, height: 48 }} />
      </View>
      <View style={{ flex: 1, marginLeft: 10, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 14 }}>
        <T v="caption" color={colors.muted} style={{ marginBottom: 2 }}>{TUTOR_NAME.toUpperCase()}</T>
        <T testID={testID}>{text}</T>
      </View>
    </View>
  );
}

export function UserBubble({ text, score, exerciseType, testID }) {
  return (
    <View style={{ alignItems: 'flex-end', marginBottom: 10 }}>
      <View style={{ maxWidth: '85%', backgroundColor: colors.teal, borderRadius: 20, padding: 14 }}>
        <T testID={testID} color="#FFFFFF">{text}</T>
        <T v="caption" color="rgba(255,255,255,0.85)" style={{ marginTop: 4 }}>
          {exerciseType === 'speak' ? `Kecocokan transkrip ${score}%` : score === 100 ? 'Jawaban benar' : 'Belum tepat'}
        </T>
      </View>
    </View>
  );
}

export function ActivityPanel({ type, options, selectedOption, onSelect, tiles, arranged, onAddWord, onUndoWord, typedAnswer, onType, onCheck, canCheck }) {
  return (
    <Card>
      <CardHeader
        icon={type === 'choose' ? 'checkmark-circle-outline' : type === 'type' ? 'create-outline' : 'reorder-two-outline'}
        title={type === 'choose' ? 'Pilih jawaban' : type === 'type' ? 'Ketik kalimat' : 'Susun kalimat'}
        subtitle={type === 'choose' ? 'Pilih kalimat Inggris yang artinya paling sesuai.' : type === 'type' ? 'Tulis terjemahan bahasa Inggris dengan lengkap.' : 'Ketuk kata sesuai urutannya.'}
      />
      {type === 'type' ? (
        <TextInput
          testID="typing-answer"
          value={typedAnswer}
          onChangeText={onType}
          placeholder="Ketik jawaban bahasa Inggris..."
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          autoCapitalize="sentences"
          autoCorrect={false}
          returnKeyType="done"
          style={{ borderWidth: 1.5, borderColor: colors.border, borderRadius: 16, padding: 14, minHeight: 54, color: colors.text, backgroundColor: colors.surface, fontFamily: fonts.regular, fontSize: 16 }}
        />
      ) : type === 'choose' ? options.map((option, index) => (
        <Pressable
          key={option}
          testID={`choice-option-${index}`}
          onPress={() => onSelect(option)}
          accessibilityRole="button"
          accessibilityState={{ selected: selectedOption === option }}
          style={{ padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: selectedOption === option ? colors.primary : colors.border, backgroundColor: selectedOption === option ? colors.coralSoft : colors.surface, marginBottom: 8 }}
        >
          <T v="bodyBold">{option}</T>
        </Pressable>
      )) : (
        <>
          <View style={{ minHeight: 58, flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10, borderRadius: 16, backgroundColor: colors.surface, marginBottom: 12 }}>
            {arranged.map((tile) => <Badge key={`${tile.id}-${tile.word}`} label={tile.word} tone="mint" />)}
            {arranged.length === 0 ? <T color={colors.muted}>Susunan kata akan muncul di sini.</T> : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {tiles.map((tile) => {
              const used = arranged.some((item) => item.id === tile.id);
              return (
                <Pressable key={`${tile.id}-${tile.word}`} testID={`word-tile-${tile.id}`} disabled={used} onPress={() => onAddWord(tile)} accessibilityRole="button" style={{ paddingVertical: 9, paddingHorizontal: 12, borderRadius: 14, backgroundColor: used ? colors.border : '#FFFFFF', borderWidth: 1, borderColor: colors.border, opacity: used ? 0.4 : 1 }}>
                  <T v="label">{tile.word}</T>
                </Pressable>
              );
            })}
          </View>
          <View style={{ marginTop: 12 }}><Button label="Hapus kata terakhir" variant="secondary" disabled={arranged.length === 0} onPress={onUndoWord} /></View>
        </>
      )}
      <View style={{ marginTop: 12 }}><Button testID="activity-check" label="Cek Jawaban" iconRight="arrow-forward" disabled={!canCheck} onPress={onCheck} /></View>
    </Card>
  );
}

export function ActivityFeedback({ last, isLastStep, onRetry, onContinue }) {
  return (
    <View>
      <Card tone={last.isCorrect ? 'tealSoft' : 'yellowSoft'}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Icon name={last.isCorrect ? 'checkmark-circle' : 'bulb'} size={24} color={last.isCorrect ? colors.teal : colors.onYellow} />
          <T v="h3" color={last.isCorrect ? colors.teal : colors.onYellow} style={{ marginLeft: 8 }}>{last.isCorrect ? 'Jawabanmu tepat!' : 'Yuk, coba perhatikan lagi.'}</T>
        </View>
        <T style={{ marginTop: 10 }}>{`Jawabanmu: ${last.transcript}`}</T>
        {!last.isCorrect ? <T v="bodyBold" color={colors.teal} style={{ marginTop: 6 }}>{`Jawaban yang tepat: ${last.answer}`}</T> : null}
      </Card>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {last.reply.canRetry ? <View style={{ flex: 1 }}><Button testID="retry-button" label="Coba lagi" icon="refresh" variant="secondary" onPress={onRetry} /></View> : null}
        <View style={{ flex: 1 }}><Button testID="next-button" label={isLastStep ? 'Selesai' : 'Lanjut'} iconRight="arrow-forward" onPress={onContinue} /></View>
      </View>
    </View>
  );
}
