# Access Performance Failover Assurance Architecture

## Failover Control Model

The service manages access-performance failover reviews for supplier-evidence records. Independent roles assess a failover path, verify the switch, validate recovery, certify failover readiness, and close the review record. Every permitted transition records the actor, request context, note, and timestamp.

The review starts with an evidence owner and may use one of three failover scopes: `access_gateway_failover`, `evidence_replica_failover`, or `exception_route_failover`. The workflow advances from `submitted` through `failover_assessed`, `switch_verified`, `recovery_validated`, and `failover_certified` before reaching `failover_closed`.

## Operational Safeguards

Transport, domain policy, validation, and persistence remain isolated. The process validates the listening port, binds to the local network interface, returns structured error contracts, handles termination signals, and atomically replaces `data/access-performance-failover-reviews.json` after accepted updates. Rejected input, role, and state requests do not write a new record state.

