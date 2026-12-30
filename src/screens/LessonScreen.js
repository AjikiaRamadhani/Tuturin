import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Screen, Card, CardHeader, Button, Badge, ProgressBar, Icon, T } from '../components/ui.js';
import { isSpeechAvailable } from '../services/speechRecognition.js';
import { colors, fonts } from '../theme.js';
import { ActivityFeedback, ActivityPanel } from './lesson/LessonPresentation.js';
import { SpeechResultPanel } from './lesson/SpeechResultPanel.js';
import { LessonChatHistory, LessonPromptCard } from './lesson/LessonPromptPanels.js';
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
    status,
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

      <LessonPromptCard step={step} exerciseType={exerciseType} hintOpen={hintOpen} setHintOpen={setHintOpen} saved={saved} onToggleVocab={onToggleVocab} />

      <LessonChatHistory chat={chat} />

      {last ? last.exerciseType === 'speak' ? (
        <SpeechResultPanel last={last} okCount={okCount} badWords={badWords} isLastStep={isLastStep} onRetry={handleRetry} onContinue={handleContinue} />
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
