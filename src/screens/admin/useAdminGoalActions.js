import { useState } from 'react';

export function useAdminGoalActions({ goalsApi, goalCatalog, refresh, onGoalsChanged, setBusy, setError, setNotice }) {
  const [goalId, setGoalId] = useState('');
  const [goalLabel, setGoalLabel] = useState('');
  const [editingGoal, setEditingGoal] = useState(null);

  const clearGoalEditor = () => {
    setEditingGoal(null);
    setGoalId('');
    setGoalLabel('');
  };

  const saveGoal = async () => {
    const id = goalId.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!/^[a-z0-9-]{2,40}$/.test(id) || goalLabel.trim().length < 2 || goalLabel.trim().length > 60) {
      setError('ID harus 2-40 karakter berupa huruf kecil/angka/tanda hubung. Nama tujuan 2-60 karakter.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await goalsApi.save({
        id,
        label: goalLabel.trim(),
        icon: editingGoal?.icon || 'flag-outline',
        active: editingGoal?.active ?? true,
        sortOrder: editingGoal?.sortOrder ?? goalCatalog.length + 1,
      });
      setNotice(editingGoal ? 'Tujuan belajar diperbarui.' : 'Tujuan belajar ditambahkan.');
      clearGoalEditor();
      await refresh();
      await onGoalsChanged?.();
    } catch (error) {
      setError(error.message || 'Tujuan belajar gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const toggleGoalActive = async (item) => {
    setBusy(true);
    setError('');
    try {
      await goalsApi.save({ ...item, active: !item.active });
      setNotice(item.active ? 'Tujuan dinonaktifkan. Materi dan progres lama tetap tersimpan.' : 'Tujuan diaktifkan kembali.');
      await refresh();
      await onGoalsChanged?.();
    } catch (error) {
      setError(error.message || 'Status tujuan gagal diperbarui.');
    } finally {
      setBusy(false);
    }
  };

  return { goalId, setGoalId, goalLabel, setGoalLabel, editingGoal, setEditingGoal, clearGoalEditor, saveGoal, toggleGoalActive };
}
