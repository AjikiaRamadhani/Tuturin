import React from 'react';
import { Image, Pressable, TextInput, View } from 'react-native';
import { Screen, Card, CardHeader, Button, Badge, ProgressBar, Icon, T } from '../components/ui.js';
import { isSpeechAvailable } from '../services/speechRecognition.js';
import { hintFor } from '../domain/logic.js';
import { colors, fonts } from '../theme.js';
import { ActivityFeedback, ActivityPanel, labelForScore, NalaBubble, ringColor, Stat, UserBubble } from './lesson/LessonPresentation.js';
import useLessonSession from './lesson/useLessonSession.js';

// Props:
//  lesson, onExit(), onFinish({ bests, transcript, seconds }),
//  savedVocab (array), onToggleVocab(step)
export default function LessonScreen({ lesson, savedVocab, onToggleVocab, onExit, onFinish }) {
  const session = useLessonSession({ lesson, onFinish });
  const {
    steps,
    stepIndex,
    step,
    exerciseType,
    options,
    tiles,
    isLastStep,
    chat,
    last,
    hintOpen,
    setHintOpen,
    message,
    setMessage,
    simText,
    setSimText,
    typedAnswer,
    setTypedAnswer,
    simInputFocused,
    setSimInputFocused,
    selectedOption,
    setSelectedOption,
    arranged,
    setArranged,
    badWords,
    okCount,
    listening,
    cancelListening,
    handleMic,
    handleSimSubmit,
    handleCheckTyped,
    handleCheckChoice,
    handleCheckOrder,
    handleRetry,
    handleContinue,
  } = session;
  const saved = (savedVocab || []).some((vocab) => vocab.en === step.en);
  return (
    <Screen avoidKeyboard>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          testID="back-button"
          onPress={() => {
            cancelListening();
            onExit();
          }}
          accessibilityRole="button"
          style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingRight: 12 }}
        >
          <Icon name="chevron-back" size={22} color={colors.primary} />
          <T v="bodyBold" color={colors.primary}>
            Kembali
          </T>
        </Pressable>
        <Badge testID="practice-progress" label={`Langkah ${stepIndex + 1} dari ${steps.length}`} tone="surface" icon="checkmark-circle" />
      </View>
      <View style={{ marginTop: 8, marginBottom: 16 }}>
        <ProgressBar value={(stepIndex + 1) / steps.length} testID="practice-bar" />
      </View>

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

      {last ? last.exerciseType === 'speak' ? (
        <View>
          <Card>
            <View style={{ alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <Image source={require('../../assets/nala-cheer.jpg')} resizeMode="contain" accessibilityLabel="Nala memberi semangat" style={{ width: 74, height: 74, borderRadius: 18, backgroundColor: '#FFFFFF' }} />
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
                <Button testID="retry-button" label="Coba lagi" icon="refresh" variant="secondary" onPress={handleRetry} />
              </View>
            ) : null}
            {last.reply.canContinue ? (
              <View style={{ flex: 1 }}>
                <Button testID="next-button" label={isLastStep ? 'Selesai' : 'Lanjut'} iconRight="arrow-forward" onPress={handleContinue} />
              </View>
            ) : null}
          </View>
        </View>
      ) : (
        <ActivityFeedback last={last} isLastStep={isLastStep} onRetry={handleRetry} onContinue={handleContinue} />
      ) : exerciseType === 'speak' ? (
        <View>
          <View style={{ alignItems: 'center', marginVertical: 12 }}>
              <View style={{ width: 144, height: 144, borderRadius: 72, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 116, height: 116, borderRadius: 58, backgroundColor: 'rgba(244,63,94,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                <Pressable
                  testID="mic-button"
                  onPress={handleMic}
                  accessibilityRole="button"
                  accessibilityLabel="Tekan untuk bicara"
                  style={({ pressed }) => ({
                    width: 88,
                    height: 88,
                    borderRadius: 44,
                    backgroundColor: listening ? colors.primary : colors.coral,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <Icon name={listening ? 'stop' : 'mic'} size={38} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>
            <T v="h3" style={{ marginTop: 12 }}>
              {listening ? 'Sedang mendengarkan...' : 'Tekan untuk bicara'}
            </T>
            <View style={{ marginTop: 8 }}>
              <Badge testID="speech-status" label={`Status: ${status}`} tone="surface" />
            </View>
            {!isSpeechAvailable() ? (
              <T v="caption" color={colors.muted} style={{ marginTop: 8, textAlign: 'center' }}>
                Suara aktif di APK. Di Expo Go gunakan Mode Simulasi.
              </T>
            ) : null}
          </View>

          {message ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.yellowSoft, borderRadius: 16, padding: 12, marginBottom: 16 }}>
              <Icon name="information-circle-outline" size={22} color={colors.onYellow} />
              <T testID="practice-message" color={colors.onYellow} style={{ flex: 1, marginLeft: 10 }}>
                {message}
              </T>
            </View>
          ) : null}

          <Card>
            <CardHeader
              icon="keypad-outline"
              title="Mode Simulasi"
              subtitle="Ketik transkrip sebagai pengganti suara. Dipakai untuk pengujian otomatis."
              right={<Badge label="Uji Teks" tone="mint" />}
            />
            <TextInput
              testID="sim-input"
              value={simText}
              onChangeText={setSimText}
              onFocus={() => setSimInputFocused(true)}
              onBlur={() => setSimInputFocused(false)}
              placeholder="Ketik transkrip di sini..."
              placeholderTextColor="#8A7172"
              selectionColor={colors.primary} cursorColor={colors.primary}
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                borderWidth: 1.5,
                borderColor: simInputFocused ? colors.primary : colors.border,
                borderRadius: 20,
                paddingVertical: 14,
                paddingHorizontal: 16,
                fontSize: 16,
                fontFamily: fonts.regular,
                color: colors.text,
                backgroundColor: simInputFocused ? '#FFFFFF' : colors.surface,
                marginBottom: 12,
              }}
            />
            <Button testID="sim-fill-target" label="Isi dengan kalimat target" icon="sparkles" variant="secondary" onPress={() => setSimText(step.en)} />
            <View style={{ marginTop: 12 }}>
              <Button testID="sim-submit" label="Kirim Transkrip" iconRight="arrow-forward" onPress={handleSimSubmit} />
            </View>
          </Card>
        </View>
      ) : (
        <View>
          {message ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.yellowSoft, borderRadius: 16, padding: 12, marginBottom: 16 }}>
              <Icon name="information-circle-outline" size={22} color={colors.onYellow} />
              <T testID="practice-message" color={colors.onYellow} style={{ flex: 1, marginLeft: 10 }}>{message}</T>
            </View>
          ) : null}
          <ActivityPanel
            type={exerciseType}
            options={options}
            selectedOption={selectedOption}
            onSelect={(option) => { setSelectedOption(option); setMessage(''); }}
            tiles={tiles}
            arranged={arranged}
            onAddWord={(tile) => { setArranged((current) => [...current, tile]); setMessage(''); }}
            onUndoWord={() => setArranged((current) => current.slice(0, -1))}
            typedAnswer={typedAnswer}
            onType={(value) => { setTypedAnswer(value); setMessage(''); }}
            onCheck={exerciseType === 'choose' ? handleCheckChoice : exerciseType === 'type' ? handleCheckTyped : handleCheckOrder}
            canCheck={exerciseType === 'choose' ? Boolean(selectedOption) : exerciseType === 'type' ? Boolean(typedAnswer.trim()) : arranged.length === tiles.length}
          />
        </View>
      )}
    </Screen>
  );
}
