import { BaseService } from './BaseService.js';

function mapGoal(row) {
  return { id: row.id, label: row.label, icon: row.icon || 'flag-outline', active: row.active, sortOrder: row.sort_order };
}

export class GoalRepository extends BaseService {
  async listActive() {
    const rows = this.unwrap(await this.client.from('learning_goals')
      .select('id, label, icon, active, sort_order').eq('active', true).order('sort_order'));
    return (rows || []).map(mapGoal);
  }

  async listAll() {
    const rows = this.unwrap(await this.client.from('learning_goals')
      .select('id, label, icon, active, sort_order').order('sort_order'));
    return (rows || []).map(mapGoal);
  }

  async save(goal) {
    this.unwrap(await this.client.from('learning_goals').upsert({
      id: goal.id,
      label: goal.label,
      icon: goal.icon || 'flag-outline',
      active: goal.active ?? true,
      sort_order: goal.sortOrder ?? 0,
    }));
  }
}
