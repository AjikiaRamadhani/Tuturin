import { useState } from 'react';
import { GOALS } from '../../data.js';
import { lessonToFormValues, normalizeLesson, parseLessonDraft } from '../../domain/lessonModel.js';

export function useAdminLessonEditor({ lessons, goalCatalog, lessonsApi, refresh, setTab, setBusy, setError, setNotice }) {
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [minutes, setMinutes] = useState(4);
  const [level, setLevel] = useState('pemula');
  const [goal, setGoal] = useState('percakapan');
  const [objectives, setObjectives] = useState('');
  const [steps, setSteps] = useState('');
  const [aiFocus, setAiFocus] = useState('');
  const [explanation, setExplanation] = useState('');
  const [vocabulary, setVocabulary] = useState('');
  const [dialogue, setDialogue] = useState('');
  const [generatedByAi, setGeneratedByAi] = useState(false);

  const clearEditor = () => {
    setEditing(null);
    setTitle('');
    setLessonId('');
    setMinutes(4);
    setLevel('pemula');
    setGoal(goalCatalog.find((item) => item.active)?.id || GOALS[0].id);
    setObjectives('');
    setSteps('');
    setExplanation('');
    setVocabulary('');
    setDialogue('');
    setGeneratedByAi(false);
  };

  const editLesson = (lesson) => {
    const form = lessonToFormValues(lesson);
    setEditing(lesson);
    setTitle(form.title);
    setLessonId(form.id);
    setMinutes(form.minutes);
    setLevel(form.level);
    setGoal(form.goal);
    setObjectives(form.objectives);
    setSteps(form.steps);
    setExplanation(form.explanation);
    setVocabulary(form.vocabulary);
    setDialogue(form.dialogue);
    setGeneratedByAi(false);
    setTab('lesson-create');
  };

  const generateLesson = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await lessonsApi.generateDraft(aiFocus);
      const lesson = normalizeLesson(result.lesson);
      const slug = lesson.title.toLowerCase().normalize('NFD').replace(/[^a-z0-9 -]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
      const form = lessonToFormValues(lesson);
      setEditing(null);
      setLessonId(`ai-${slug}-${Date.now().toString().slice(-5)}`);
      setTitle(form.title);
      setMinutes(form.minutes || 6);
      setLevel(form.level);
      setGoal(form.goal);
      setObjectives(form.objectives);
      setSteps(form.steps);
      setExplanation(form.explanation);
      setVocabulary(form.vocabulary);
      setDialogue(form.dialogue);
      setGeneratedByAi(true);
      setNotice('Draf AI siap. Periksa dan edit semua bagian sebelum disimpan atau diterbitkan.');
    } catch (error) {
      setError(error.message || 'Materi AI gagal dibuat.');
    } finally {
      setBusy(false);
    }
  };

  const saveLesson = async () => {
    const parsed = parseLessonDraft({
      id: lessonId, title, level, goal, minutes, objectives, steps, explanation, vocabulary, dialogue,
      published: editing?.published,
    }, {
      sortOrder: editing?.sortOrder ?? lessons.length + 1,
      activeGoals: [
        ...goalCatalog.filter((item) => item.active),
        ...(editing && !goalCatalog.some((item) => item.id === editing.goal && item.active) ? [{ id: editing.goal }] : []),
      ],
    });
    if (!parsed.lesson) {
      setError(parsed.errors.join(' '));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await lessonsApi.save(parsed.lesson);
      setNotice(editing ? 'Perubahan pelajaran tersimpan.' : 'Pelajaran tersimpan sebagai draf.');
      clearEditor();
      await refresh();
    } catch (error) {
      setError(error.message || 'Pelajaran gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  return {
    editing, setEditing, title, setTitle, lessonId, setLessonId, minutes, setMinutes,
    level, setLevel, goal, setGoal, objectives, setObjectives, steps, setSteps,
    aiFocus, setAiFocus, explanation, setExplanation, vocabulary, setVocabulary,
    dialogue, setDialogue, generatedByAi, clearEditor, editLesson, generateLesson, saveLesson,
  };
}
