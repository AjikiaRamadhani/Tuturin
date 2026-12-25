import { useEffect, useRef, useState } from 'react';
import { startListening } from '../../services/speechRecognition.js';
import { evaluate, nalaReply, normalizeText } from '../../domain/logic.js';
import { choiceOptions, exerciseTypeFor, promptForStep, wordTiles } from '../../domain/lessonPractice.js';
import { messageForError } from './LessonPresentation.js';

export default function useLessonSession({ lesson, onFinish }) {
  const steps = lesson.steps;
  const firstPrompt = promptForStep(steps[0], 0, steps.length);
  const startedAt = useRef(null);
  const stopRef = useRef(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [chat, setChat] = useState([{ role: 'nala', text: firstPrompt }]);
  const [transcript, setTranscript] = useState([{ role: 'nala', text: firstPrompt }]);
  const [attempts, setAttempts] = useState(0);
  const [bests, setBests] = useState([]);
  const [last, setLast] = useState(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [status, setStatus] = useState('Siap');
  const [message, setMessage] = useState('');
  const [simText, setSimText] = useState('');
  const [typedAnswer, setTypedAnswer] = useState('');
  const [simInputFocused, setSimInputFocused] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [arranged, setArranged] = useState([]);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => () => {
    if (stopRef.current?.cancel) stopRef.current.cancel();
  }, []);

  const step = steps[stepIndex];
  const exerciseType = exerciseTypeFor(stepIndex);
  const options = exerciseType === 'choose' ? choiceOptions(steps, stepIndex, step.en) : [];
  const tiles = exerciseType === 'order' ? wordTiles(step.en, stepIndex) : [];
  const isLastStep = stepIndex + 1 >= steps.length;

  const updateBest = (score) => {
    setBests((current) => {
      const next = [...current];
      next[stepIndex] = Math.max(next[stepIndex] || 0, score);
      return next;
    });
  };

  const submitSpeech = (text) => {
    const result = evaluate(step.en, text);
    const nextAttempts = attempts + 1;
    const reply = nalaReply(result.score, nextAttempts, stepIndex);
    setAttempts(nextAttempts);
    updateBest(result.score);
    const userMsg = { role: 'user', text, score: result.score, exerciseType: 'speak' };
    const nalaMsg = { role: 'nala', text: reply.text };
    setChat((current) => [...current, userMsg, nalaMsg]);
    setTranscript((current) => [...current, userMsg, nalaMsg]);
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
    const userMsg = { role: 'user', text: answer, score, exerciseType };
    const nalaMsg = { role: 'nala', text: reply.text };
    setChat((current) => [...current, userMsg, nalaMsg]);
    setTranscript((current) => [...current, userMsg, nalaMsg]);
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
    const userMsg = { role: 'user', text: answer, score: result.score, exerciseType: 'type' };
    const nalaMsg = { role: 'nala', text: reply.text };
    setChat((current) => [...current, userMsg, nalaMsg]);
    setTranscript((current) => [...current, userMsg, nalaMsg]);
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

  const handleRetry = () => {
    setLast(null);
    setHintOpen(false);
    setSelectedOption(null);
    setArranged([]);
    setSimText('');
    setTypedAnswer('');
  };

  const handleContinue = () => {
    if (isLastStep) {
      const seconds = Math.round((Date.now() - (startedAt.current || Date.now())) / 1000);
      const stepScores = steps.map((item, index) => ({
        position: index,
        en: item.en,
        id: item.id,
        score: Number.isFinite(bests[index]) ? bests[index] : 0,
      }));
      onFinish({ bests, stepScores, transcript, seconds });
      return;
    }
    const nextIndex = stepIndex + 1;
    const intro = { role: 'nala', text: promptForStep(steps[nextIndex], nextIndex, steps.length) };
    setStepIndex(nextIndex);
    setChat([intro]);
    setTranscript((current) => [...current, intro]);
    setAttempts(0);
    setLast(null);
    setHintOpen(false);
    setMessage('');
    setSimText('');
    setTypedAnswer('');
    setSelectedOption(null);
    setArranged([]);
  };

  const cancelListening = () => {
    if (stopRef.current?.cancel) stopRef.current.cancel();
  };
  const badWords = last ? last.result.words.filter((word) => !word.ok).map((word) => word.word) : [];
  const okCount = last ? last.result.words.filter((word) => word.ok).length : 0;

  return {
    steps,
    stepIndex,
    step,
    exerciseType,
    options,
    tiles,
    isLastStep,
    chat,
    bests,
    last,
    hintOpen,
    setHintOpen,
    status,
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
    listening: status === 'Mendengarkan',
    cancelListening,
    handleMic,
    handleSimSubmit,
    handleCheckTyped,
    handleCheckChoice,
    handleCheckOrder,
    handleRetry,
    handleContinue,
  };
}
