import { BaseService } from './BaseService.js';
import { loadJSON, saveJSON } from './storage.js';
import { LESSONS } from '../data.js';
import { lessonToDatabasePayload, normalizeLesson } from '../domain/lessonModel.js';

const CACHE_KEY = 'tuturin:lessons-cache:v3';

export class LessonRepository extends BaseService {
  async listAll() {
    const rows = this.unwrap(await this.client
      .from('lessons')
      .select('id, level, goal, title, minutes, objectives, content, sort_order, published, lesson_steps(position, en, id_text)')
      .order('sort_order', { ascending: true }));
    return (rows || []).map(normalizeLesson);
  }

  async save(lesson) {
    this.unwrap(await this.client.rpc('save_lesson', { p: lessonToDatabasePayload(lesson) }));
  }

  async swapOrder(firstId, secondId) {
    this.unwrap(await this.client.rpc('swap_lesson_order', { p_first: firstId, p_second: secondId }));
  }

  async generateDraft(focus = '') {
    return this.unwrap(await this.client.functions.invoke('generate-lesson', {
      body: { focus },
    }));
  }

  async remove(id) {
    this.unwrap(await this.client.from('lessons').delete().eq('id', id));
  }

  async listPublished() {
    try {
      const rows = this.unwrap(await this.client
        .from('lessons')
        .select('id, level, goal, title, minutes, objectives, content, sort_order, lesson_steps(position, en, id_text)')
        .eq('published', true)
        .order('sort_order', { ascending: true }));

      const lessons = (rows || []).map(normalizeLesson).filter((lesson) => lesson.steps.length > 0);
      await saveJSON(CACHE_KEY, lessons);
      return { lessons, source: 'server' };
    } catch (error) {
      const cached = await loadJSON(CACHE_KEY);
      if (Array.isArray(cached) && cached.length > 0) return { lessons: cached.map(normalizeLesson), source: 'cache' };
      return { lessons: LESSONS.map(normalizeLesson), source: 'bundled', warning: error.message };
    }
  }
}

