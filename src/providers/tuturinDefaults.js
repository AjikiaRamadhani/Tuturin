import { GOALS } from '../data.js';

export const defaultGoals = () => GOALS.map((goal, index) => ({ ...goal, active: true, sortOrder: index + 1 }));
export const hasPreferences = (profile) => Boolean(profile && profile.level && profile.goal && profile.target);
