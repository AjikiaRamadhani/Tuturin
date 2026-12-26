import React, { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Screen, Card, T } from '../components/ui.js';
import { colors } from '../theme.js';
import AdminHeader from './admin/AdminHeader.js';
import AdminGoalsPanel from './admin/AdminGoalsPanel.js';
import AdminLessonFormPanel from './admin/AdminLessonFormPanel.js';
import AdminLessonManagerPanel from './admin/AdminLessonManagerPanel.js';
import AdminOverviewPanel from './admin/AdminOverviewPanel.js';
import AdminNavigation from './admin/AdminNavigation.js';
import AdminUsersPanel from './admin/AdminUsersPanel.js';
import { useAdminWorkspace } from './admin/useAdminWorkspace.js';

export default function AdminScreen(props) {
  const { width } = useWindowDimensions();
  const [navOpen, setNavOpen] = useState(width >= 760);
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
    <Screen contentMaxWidth={width >= 760 ? 1200 : 640}>
      <AdminHeader profile={profile} compact={compact} onOpenAccount={onOpenAccount} onSignOut={logout} />

      <View style={{ flexDirection: width >= 760 ? 'row' : 'column', alignItems: 'stretch', gap: 16, marginTop: 20 }}>
        <AdminNavigation
          selected={tab}
          vertical={width >= 760}
          expanded={navOpen}
          onToggle={() => setNavOpen((current) => !current)}
          onSelect={(nextTab) => {
            setTab(nextTab);
            if (nextTab === 'lesson-create' && !editing) clearEditor();
            if (nextTab === 'lesson-manage') setEditing(null);
            if (width < 760) setNavOpen(false);
          }}
        />

        <View style={{ flex: 1, minWidth: 0 }}>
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
        </View>
      </View>
    </Screen>
  );
}
