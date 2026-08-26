import { conflict, forbidden, missing } from './errors.mjs';
import { failoverScope, text } from './validation.mjs';

const transitions = {
  assessFailover: { from: 'submitted', to: 'failover_assessed', role: 'failover_assessment_analyst', event: 'failover_assessed' },
  verifySwitch: { from: 'failover_assessed', to: 'switch_verified', role: 'failover_switch_verifier', event: 'failover_switch_verified' },
  validateRecovery: { from: 'switch_verified', to: 'recovery_validated', role: 'failover_recovery_validator', event: 'failover_recovery_validated' },
  certifyFailover: { from: 'recovery_validated', to: 'failover_certified', role: 'failover_authority', event: 'failover_certified' },
  closeFailover: { from: 'failover_certified', to: 'failover_closed', role: 'failover_registrar', event: 'failover_closed' }
};

const timestamp = () => new Date().toISOString();
const requireRole = (actor, role) => {
  if (!actor?.id || actor.role !== role) throw forbidden(`role ${role} is required`);
};

export class AccessPerformanceFailoverService {
  constructor(store) {
    this.store = store;
  }

  submit(input, actor, requestId) {
    requireRole(actor, 'evidence_owner');
    const database = this.store.read();
    const now = timestamp();
    const review = {
      id: crypto.randomUUID(),
      supplierId: text(input.supplierId, 'supplier id'),
      evidenceReference: text(input.evidenceReference, 'evidence reference'),
      failoverReference: text(input.failoverReference, 'failover reference'),
      failoverScope: failoverScope(input.failoverScope),
      status: 'submitted',
      createdAt: now,
      updatedAt: now,
      events: [{ type: 'access_performance_failover_submitted', actorId: actor.id, requestId, at: now }]
    };
    database.accessPerformanceFailoverReviews.push(review);
    this.store.write(database);
    return review;
  }

  transition(id, action, input, actor, requestId) {
    const policy = transitions[action];
    if (!policy) throw missing('action was not found');
    requireRole(actor, policy.role);
    const database = this.store.read();
    const review = database.accessPerformanceFailoverReviews.find((entry) => entry.id === id);
    if (!review) throw missing('access-performance failover review was not found');
    if (review.status !== policy.from) throw conflict(`access-performance failover review must be ${policy.from}`);
    const note = text(input.note, 'note');
    const now = timestamp();
    review.status = policy.to;
    review.updatedAt = now;
    review.events.push({ type: policy.event, actorId: actor.id, requestId, note, at: now });
    database.accessPerformanceFailoverReviews = database.accessPerformanceFailoverReviews.map((entry) => entry.id === id ? review : entry);
    this.store.write(database);
    return review;
  }

  get(id) {
    const review = this.store.read().accessPerformanceFailoverReviews.find((entry) => entry.id === id);
    if (!review) throw missing('access-performance failover review was not found');
    return review;
  }
}
