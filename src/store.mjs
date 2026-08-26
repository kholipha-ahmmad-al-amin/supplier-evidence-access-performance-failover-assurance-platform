import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export class AtomicStore {
  constructor(file) {
    this.file = file;
  }

  read() {
    try {
      const data = JSON.parse(readFileSync(this.file, 'utf8'));
      return { accessPerformanceFailoverReviews: Array.isArray(data.accessPerformanceFailoverReviews) ? data.accessPerformanceFailoverReviews : [] };
    } catch (error) {
      if (error.code === 'ENOENT') return { accessPerformanceFailoverReviews: [] };
      throw error;
    }
  }

  write(data) {
    mkdirSync(dirname(this.file), { recursive: true });
    const temporaryPath = `${this.file}.tmp`;
    writeFileSync(temporaryPath, JSON.stringify(data, null, 2));
    renameSync(temporaryPath, this.file);
  }
}
