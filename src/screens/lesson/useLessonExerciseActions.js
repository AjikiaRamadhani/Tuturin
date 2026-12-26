import { startListening } from '../../services/speechRecognition.js';
import { evaluate, nalaReply, normalizeText } from '../../domain/logic.js';
import { messageForError } from './LessonPresentation.js';

export function useLessonExerciseActions({
  step, stepIndex, exerciseType, attempts, simText, typedAnswer, status,
  selectedOption, arranged, tiles, stopRef,
  setAttempts, setChat, setTranscript, setLast, setSimText, setMessage, setStatus,
  updateBest,
}) {
  const submitSpeech = (text) => {
    const result = evaluate(step.en, text);
    const nextAttempts = attempts + 1;
    const reply = nalaReply(result.score, nextAttempts, stepIndex);
    setAttempts(nextAttempts);
    updateBest(result.score);
    const userMessage = { role: 'user', text, score: result.score, exerciseType: 'speak' };
    const nalaMessage = { role: 'nala', text: reply.text };
    setChat((current) => [...current, userMessage, nalaMessage]);
    setTranscript((current) => [...current, userMessage, nalaMessage]);
    setLast({ transcript: text, result, reply, exerciseType: 'speak' });
    setSimText('');
    setMessage('');
    setStatus('Siap');
  };

  const handleMic = () => {
    if (status === 'Mendengarkan' && stopRef.current) {
      stopRef.current();
      return;
    }
    setMessage('');
    setStatus('Mendengarkan');
    stopRef.current = startListening({
      onStatus: setStatus,
      onResult: submitSpeech,
      onError: ({ code }) => {
        setStatus('Siap');
        setMessage(messageForError(code));
      },
    });
  };

  const handleSimSubmit = () => {
    if (exerciseType !== 'speak') return;
    if (!simText.trim()) {
      setMessage('Suara tidak terdeteksi. Coba lagi.');
      return;
    }
    submitSpeech(simText.trim());
  };

  const submitInteractive = (answer) => {
    const isCorrect = exerciseType === 'choose'
      ? answer === step.en
      : normalizeText(answer) === normalizeText(step.en);
    const score = isCorrect ? 100 : 0;
    const result = evaluate(step.en, isCorrect ? step.en : '');
    const reply = {
      text: isCorrect ? 'Betul! Kamu memahami frasa ini.' : 'Belum tepat. Coba cek lagi arti kalimatnya.',
      canRetry: !isCorrect,
      canContinue: true,
    };
    updateBest(score);
    const userMessage = { role: 'user', text: answer, score, exerciseType };
    const nalaMessage = { role: 'nala', text: reply.text };
    setChat((current) => [...current, userMessage, nalaMessage]);
    setTranscript((current) => [...current, userMessage, nalaMessage]);
    setLast({ transcript: answer, answer: step.en, result, reply, exerciseType, isCorrect });
    setMessage('');
  };

  const handleCheckTyped = () => {
    const answer = typedAnswer.trim();
    if (!answer) {
      setMessage('Ketik jawabanmu dulu ya.');
      return;
    }
    const result = evaluate(step.en, answer);
    const isCorrect = result.score >= 90;
    const reply = {
      text: isCorrect ? 'Bagus! Kalimat yang kamu ketik sudah tepat.' : 'Jawaban sudah diperiksa. Perhatikan kata yang masih berbeda, lalu coba lagi.',
      canRetry: !isCorrect,
      canContinue: true,
    };
    updateBest(result.score);
    const userMessage = { role: 'user', text: answer, score: result.score, exerciseType: 'type' };
    const nalaMessage = { role: 'nala', text: reply.text };
    setChat((current) => [...current, userMessage, nalaMessage]);
    setTranscript((current) => [...current, userMessage, nalaMessage]);
    setLast({ transcript: answer, answer: step.en, result, reply, exerciseType: 'type', isCorrect });
    setMessage('');
  };

  const handleCheckChoice = () => {
    if (!selectedOption) {
      setMessage('Pilih satu jawaban dulu ya.');
      return;
    }
    submitInteractive(selectedOption);
  };

  const handleCheckOrder = () => {
    if (arranged.length !== tiles.length) {
      setMessage('Susun semua kata terlebih dahulu.');
      return;
    }
    submitInteractive(arranged.map((tile) => tile.word).join(' '));
  };

  return { handleMic, handleSimSubmit, handleCheckTyped, handleCheckChoice, handleCheckOrder };
}
