import React from 'react';
import { Image, View } from 'react-native';
import { Card, CardHeader, Button, Icon, T } from '../../components/ui.js';
import { colors } from '../../theme.js';
import { labelForScore, ringColor, Stat } from './LessonPresentation.js';

export function SpeechResultPanel({ last, okCount, badWords, isLastStep, onRetry, onContinue }) {
  return (
        <View>
          <Card>
            <View style={{ alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <Image source={require('../../../assets/nala-cheer.jpg')} resizeMode="contain" accessibilityLabel="Nala memberi semangat" style={{ width: 74, height: 74, borderRadius: 18, backgroundColor: '#FFFFFF' }} />
              <View
                style={{
                  width: 132,
                  height: 132,
                  borderRadius: 66,
                  borderWidth: 12,
                  borderColor: ringColor(last.result.score),
                  backgroundColor: '#FFFFFF',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <T v="display" testID="score-text" style={{ fontSize: 32, lineHeight: 40, textAlign: 'center' }}>{`${last.result.score}%`}</T>
              </View>
              </View>
              <T v="caption" color={colors.muted} style={{ marginTop: 8, textAlign: 'center' }}>
                KECOCOKAN TRANSKRIP
              </T>
              <T v="h2" testID="score-label" style={{ marginTop: 14, textAlign: 'center' }}>
                {labelForScore(last.result.score)}
              </T>
              <T v="caption" color={colors.muted} style={{ marginTop: 4, textAlign: 'center' }}>
                Dihitung dari kecocokan kata transkrip dengan kalimat target, bukan analisis audio.
              </T>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
              <Stat testID="stat-correct" label="Kata benar" value={`${okCount}/${last.result.words.length}`} bg={colors.tealSoft} fg={colors.teal} />
              <Stat testID="stat-wrong" label="Perlu dilatih" value={`${badWords.length}`} bg={colors.badBg} fg={colors.bad} />
              <Stat testID="stat-extra" label="Kata tambahan" value={`${last.result.extra.length}`} bg={colors.yellowSoft} fg={colors.onYellow} />
            </View>
          </Card>

          <Card>
            <CardHeader icon="locate-outline" title="Kalimat target" />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {last.result.words.map((w, i) => (
                <View
                  key={`${w.word}-${i}`}
                  testID={`word-${i}-${w.ok ? 'ok' : 'bad'}`}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    borderRadius: 999,
                    backgroundColor: w.ok ? colors.mint : colors.badBg,
                  }}
                >
                  <Icon name={w.ok ? 'checkmark-circle' : 'close-circle'} size={16} color={w.ok ? colors.onMint : colors.bad} />
                  <T v="label" color={w.ok ? colors.onMint : colors.bad} style={{ marginLeft: 6 }}>
                    {w.word}
                  </T>
                </View>
              ))}
            </View>
            <T v="bodyBold" testID="bad-words-text" color={badWords.length === 0 ? colors.teal : colors.bad}>
              {badWords.length === 0 ? 'Semua kata sudah benar.' : `Kata yang perlu dilatih: ${badWords.join(', ')}`}
            </T>
            {last.result.extra.length > 0 && (
              <T testID="extra-words-text" color={colors.muted} style={{ marginTop: 4 }}>
                {`Kata tambahan yang terdengar: ${last.result.extra.join(', ')}`}
              </T>
            )}
          </Card>

          <Card>
            <CardHeader icon="bulb-outline" title="Tata bahasa" />
            {last.result.grammar.length === 0 ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.tealSoft, borderRadius: 16, padding: 14 }}>
                <Icon name="checkmark-circle" size={22} color={colors.teal} />
                <T testID="grammar-none" color={colors.teal} style={{ flex: 1, marginLeft: 10 }}>
                  Tidak ada kesalahan tata bahasa yang terdeteksi.
                </T>
              </View>
            ) : (
              last.result.grammar.map((g, i) => (
                <View key={`${g.id}-${i}`} testID={`grammar-issue-${i}`} style={{ marginBottom: 10, padding: 14, borderRadius: 16, backgroundColor: colors.yellowSoft }}>
                  <T v="bodyBold" color={colors.onYellow}>{`"${g.found}"`}</T>
                  <T style={{ marginTop: 4 }}>{g.message}</T>
                  <T v="bodyBold" color={colors.teal} style={{ marginTop: 6 }}>{`Saran: ${g.suggestion}`}</T>
                </View>
              ))
            )}
          </Card>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            {last.reply.canRetry ? (
              <View style={{ flex: 1 }}>
                <Button testID="retry-button" label="Coba lagi" icon="refresh" variant="secondary" onPress={onRetry} />
              </View>
            ) : null}
            {last.reply.canContinue ? (
              <View style={{ flex: 1 }}>
                <Button testID="next-button" label={isLastStep ? 'Selesai' : 'Lanjut'} iconRight="arrow-forward" onPress={onContinue} />
              </View>
            ) : null}
          </View>
        </View>
  );
}
