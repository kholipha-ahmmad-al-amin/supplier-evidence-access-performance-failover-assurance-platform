import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AccessPerformanceFailoverService } from '../src/domain.mjs';
import { AtomicStore } from '../src/store.mjs';

class MemoryStore {
  constructor() {
    this.database = { accessPerformanceFailoverReviews: [] };
    this.writes = 0;
  }
  read() { return structuredClone(this.database); }
  write(data) { this.database = structuredClone(data); this.writes += 1; }
}

const owner = { id: 'owner-838', role: 'evidence_owner' };
const input = {
  supplierId: 'SUP-838',
  evidenceReference: 'EVD-838',
  failoverReference: 'FLV-838-ACCESS-01',
  failoverScope: 'access_gateway_failover'
};
const chain = [
  { action: 'assessFailover', role: 'failover_assessment_analyst' },
  { action: 'verifySwitch', role: 'failover_switch_verifier' },
  { action: 'validateRecovery', role: 'failover_recovery_validator' },
  { action: 'certifyFailover', role: 'failover_authority' },
  { action: 'closeFailover', role: 'failover_registrar' }
];

describe('AccessPerformanceFailoverService', () => {
  it('records a complete independently controlled access-performance failover lifecycle', () => {
    const store = new MemoryStore();
    const service = new AccessPerformanceFailoverService(store);
    let review = service.submit(input, owner, 'request-submit-838');
    for (const step of chain) {
      review = service.transition(review.id, step.action, { note: `${step.action} completed` }, { id: step.role, role: step.role }, `request-${step.action}-838`);
    }
    expect(review.status).toBe('failover_closed');
    expect(review.events.map((event) => event.type)).toContain('failover_closed');
    expect(store.writes).toBe(6);
  });

  it('rejects invalid failover scopes before persistence', () => {
    const store = new MemoryStore();
    const service = new AccessPerformanceFailoverService(store);
    expect(() => service.submit({ ...input, failoverScope: 'other' }, owner, 'request-invalid-838')).toThrow('failover scope is invalid');
    expect(store.writes).toBe(0);
  });

  it('preserves state when an actor lacks the required role', () => {
    const store = new MemoryStore();
    const service = new AccessPerformanceFailoverService(store);
    const review = service.submit(input, owner, 'request-role-838');
    expect(() => service.transition(review.id, 'assessFailover', { note: 'attempt' }, owner, 'request-role-denied-838')).toThrow('role failover_assessment_analyst is required');
    expect(service.get(review.id).status).toBe('submitted');
    expect(store.writes).toBe(1);
  });

  it('creates an empty collection when the data file is absent', () => {
    const directory = mkdtempSync(join(tmpdir(), 'access-performance-failover-'));
    try {
      const store = new AtomicStore(join(directory, 'data', 'access-performance-failover-reviews.json'));
      expect(store.read()).toEqual({ accessPerformanceFailoverReviews: [] });
      store.write({ accessPerformanceFailoverReviews: [] });
      expect(store.read()).toEqual({ accessPerformanceFailoverReviews: [] });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
