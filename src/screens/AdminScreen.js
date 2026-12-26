import React, { useWindowDimensions } from 'react';
import { View } from 'react-native';
import { Screen, Card, Chip, T } from '../components/ui.js';
import { colors } from '../theme.js';
import AdminHeader from './admin/AdminHeader.js';
import AdminGoalsPanel from './admin/AdminGoalsPanel.js';
import AdminLessonFormPanel from './admin/AdminLessonFormPanel.js';
import AdminLessonManagerPanel from './admin/AdminLessonManagerPanel.js';
import AdminOverviewPanel from './admin/AdminOverviewPanel.js';
import AdminUsersPanel from './admin/AdminUsersPanel.js';
import { useAdminWorkspace } from './admin/useAdminWorkspace.js';

export default function AdminScreen(props) {
  const { width } = useWindowDimensions();
  const { profile, onOpenAccount } = props;
  const {
    compact, tab, setTab, lessons, users, dashboard, goalCatalog,
    goalId, setGoalId, goalLabel, setGoalLabel, editingGoal, setEditingGoal, editing, setEditing,
    title, setTitle, lessonId, setLessonId, level, setLevel,
    goal, setGoal, objectives, setObjectives, steps, setSteps, aiFocus, setAiFocus,
    explanation, setExplanation, vocabulary, setVocabulary, dialogue, setDialogue,
    generatedByAi, focusedInput, setFocusedInput, busy, error, notice,
    lessonLevelFilter, setLessonLevelFilter, lessonGoalFilter, setLessonGoalFilter,
    refresh, clearEditor, clearGoalEditor, saveGoal, toggleGoalActive, editLesson,
    generateLesson, saveLesson, togglePublished, removeLesson, updateUser, logout,
  } = useAdminWorkspace(props);

  return (
    <Screen contentMaxWidth={width >= 900 ? 1120 : 640}>
      <AdminHeader profile={profile} compact={compact} onOpenAccount={onOpenAccount} onSignOut={logout} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 22, marginBottom: 16 }}>
        <Chip testID="admin-tab-overview" label="Ringkasan" selected={tab === 'overview'} onPress={() => setTab('overview')} icon="stats-chart-outline" />
        <Chip testID="admin-tab-create-lesson" label="Buat materi" selected={tab === 'lesson-create'} onPress={() => { setTab('lesson-create'); if (!editing) clearEditor(); }} icon="add-circle-outline" />
        <Chip testID="admin-tab-manage-lessons" label="Manajemen materi" selected={tab === 'lesson-manage'} onPress={() => { setTab('lesson-manage'); setEditing(null); }} icon="library-outline" />
        <Chip testID="admin-tab-goals" label="Tujuan belajar" selected={tab === 'goals'} onPress={() => setTab('goals')} icon="flag-outline" />
        <Chip testID="admin-tab-users" label="Pengguna" selected={tab === 'users'} onPress={() => setTab('users')} icon="people-outline" />
      </View>

      {error ? <Card tone="coralSoft"><T testID="admin-error" color={colors.bad}>{error}</T></Card> : null}
      {notice ? <Card tone="tealSoft"><T color={colors.teal}>{notice}</T></Card> : null}

      {tab === 'overview' ? (
        <AdminOverviewPanel dashboard={dashboard} compact={compact} busy={busy} onRefresh={refresh} />
      ) : tab === 'lesson-create' ? (
        <AdminLessonFormPanel
          editing={editing}
          aiFocus={aiFocus}
          setAiFocus={setAiFocus}
          focusedInput={focusedInput}
          setFocusedInput={setFocusedInput}
          generatedByAi={generatedByAi}
          busy={busy}
          onGenerate={generateLesson}
          lessonId={lessonId}
          setLessonId={setLessonId}
          title={title}
          setTitle={setTitle}
          level={level}
          setLevel={setLevel}
          goal={goal}
          setGoal={setGoal}
          goalCatalog={goalCatalog}
          objectives={objectives}
          setObjectives={setObjectives}
          explanation={explanation}
          setExplanation={setExplanation}
          vocabulary={vocabulary}
          setVocabulary={setVocabulary}
          dialogue={dialogue}
          setDialogue={setDialogue}
          steps={steps}
          setSteps={setSteps}
          onSave={saveLesson}
          onCancel={clearEditor}
        />
      ) : tab === 'lesson-manage' ? (
        <AdminLessonManagerPanel
          lessons={lessons}
          goalCatalog={goalCatalog}
          levelFilter={lessonLevelFilter}
          setLevelFilter={setLessonLevelFilter}
          goalFilter={lessonGoalFilter}
          setGoalFilter={setLessonGoalFilter}
          busy={busy}
          onRefresh={refresh}
          onEdit={editLesson}
          onTogglePublished={togglePublished}
          onRemove={removeLesson}
        />
      ) : tab === 'goals' ? (
        <AdminGoalsPanel
          goalId={goalId}
          setGoalId={setGoalId}
          goalLabel={goalLabel}
          setGoalLabel={setGoalLabel}
          editingGoal={editingGoal}
          goalCatalog={goalCatalog}
          busy={busy}
          focusedInput={focusedInput}
          setFocusedInput={setFocusedInput}
          onSave={saveGoal}
          onCancel={clearGoalEditor}
          onEdit={(item) => { setEditingGoal(item); setGoalId(item.id); setGoalLabel(item.label); }}
          onToggleActive={toggleGoalActive}
          onRefresh={refresh}
        />
      ) : (
        <AdminUsersPanel users={users} profile={profile} busy={busy} onUpdateUser={updateUser} />
      )}
    </Screen>
  );
}
