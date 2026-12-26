import { useEffect, useRef, useState } from 'react';
import { choiceOptions, exerciseTypeFor, promptForStep, wordTiles } from '../../domain/lessonPractice.js';
import { useLessonExerciseActions } from './useLessonExerciseActions.js';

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

  const { handleMic, handleSimSubmit, handleCheckTyped, handleCheckChoice, handleCheckOrder } = useLessonExerciseActions({
    step, stepIndex, exerciseType, attempts, simText, typedAnswer, status,
    selectedOption, arranged, tiles, stopRef, setAttempts, setChat, setTranscript,
    setLast, setSimText, setMessage, setStatus, updateBest,
  });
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
