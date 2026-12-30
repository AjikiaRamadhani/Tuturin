import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLearningPath, canOpenPathLesson, nextPathLesson } from '../../src/domain/learningPath.js';

const lessons = [
  { id: 'beginner-a', level: 'pemula', goal: 'percakapan', title: 'A', sortOrder: 1 },
  { id: 'beginner-b', level: 'pemula', goal: 'percakapan', title: 'B', sortOrder: 2 },
  { id: 'intermediate-a', level: 'menengah', goal: 'percakapan', title: 'C', sortOrder: 3 },
];

test('learning path opens current lesson only after previous lessons are completed', () => {
  const path = buildLearningPath(lessons, 'pemula', 'percakapan', []);
  assert.equal(path[0].pathStatus, 'current');
  assert.equal(path[1].pathStatus, 'locked');
  assert.equal(path[2].pathStatus, 'locked');
});

test('learning path keeps completed lessons accessible', () => {
  const path = buildLearningPath(lessons, 'pemula', 'percakapan', ['beginner-a']);
  assert.equal(path[0].pathStatus, 'completed');
  assert.equal(path[1].pathStatus, 'current');
  assert.equal(canOpenPathLesson(lessons, 'pemula', 'percakapan', ['beginner-a'], 'beginner-a'), true);
  assert.equal(canOpenPathLesson(lessons, 'pemula', 'percakapan', ['beginner-a'], 'beginner-b'), true);
  assert.equal(canOpenPathLesson(lessons, 'pemula', 'percakapan', ['beginner-a'], 'intermediate-a'), false);
});

test('nextPathLesson returns current or the latest completed lesson', () => {
  assert.equal(nextPathLesson(buildLearningPath(lessons, 'pemula', 'percakapan', []))?.id, 'beginner-a');
  assert.equal(nextPathLesson(buildLearningPath(lessons, 'pemula', 'percakapan', ['beginner-a', 'beginner-b']))?.id, 'intermediate-a');
  assert.equal(nextPathLesson(buildLearningPath(lessons, 'pemula', 'percakapan', ['beginner-a', 'beginner-b', 'intermediate-a']))?.id, 'intermediate-a');
});
