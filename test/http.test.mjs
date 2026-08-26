import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.mjs';
import { AccessPerformanceFailoverService } from '../src/domain.mjs';

class MemoryStore {
  constructor() { this.database = { accessPerformanceFailoverReviews: [] }; }
  read() { return structuredClone(this.database); }
  write(data) { this.database = structuredClone(data); }
}

const headers = {
  'x-actor-id': 'owner-http-838',
  'x-actor-role': 'evidence_owner',
  'x-request-id': 'request-http-838'
};
const body = {
  supplierId: 'SUP-838',
  evidenceReference: 'EVD-838',
  failoverReference: 'FLV-838-ACCESS-01',
  failoverScope: 'access_gateway_failover'
};

describe('access-performance failover HTTP transport', () => {
  it('returns a valid client request identifier for accepted submission', async () => {
    const app = createApp(new AccessPerformanceFailoverService(new MemoryStore()));
    const response = await request(app).post('/access-performance-failover-reviews').set(headers).send(body);
    expect(response.status).toBe(201);
    expect(response.headers['x-request-id']).toBe(headers['x-request-id']);
    expect(response.body.status).toBe('submitted');
  });

  it('returns a structured 422 error for invalid input', async () => {
    const app = createApp(new AccessPerformanceFailoverService(new MemoryStore()));
    const response = await request(app).post('/access-performance-failover-reviews').set(headers).send({ ...body, failoverScope: 'invalid' });
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('invalid_input');
    expect(response.body.error.requestId).toBe(headers['x-request-id']);
  });
});
