import { BaseService } from './BaseService.js';

export class AdminAnalyticsRepository extends BaseService {
  async getSummary() {
    return this.unwrap(await this.client.rpc('admin_learning_summary'));
  }
}
