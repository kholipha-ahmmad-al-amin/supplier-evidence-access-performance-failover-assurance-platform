import { inputError } from './errors.mjs';

export const text = (value, name) => {
  if (typeof value !== 'string' || !value.trim()) throw inputError(`${name} is required`);
  return value.trim();
};

export const failoverScope = (value) => {
  value = text(value, 'failover scope');
  if (!['access_gateway_failover', 'evidence_replica_failover', 'exception_route_failover'].includes(value)) throw inputError('failover scope is invalid');
  return value;
};

export const actor = (headers) => ({ id: headers['x-actor-id'], role: headers['x-actor-role'] });
