# Supplier Evidence Access Performance Failover Assurance Platform

## The Problem

Supplier evidence access can become unavailable when gateway, replica, or exception-routing failover controls are not assessed through a documented and independent review process. Informal checks leave organizations unable to prove that a switching path was verified, recovery was validated, or the review reached an accountable closure.

## The Solution

This service records an access-performance failover review through five independent roles: failover-assessment analyst, failover-switch verifier, failover-recovery validator, failover authority, and failover registrar. The domain layer enforces a monotonic lifecycle, requires the responsible role for each transition, validates input before mutation, retains state on rejected requests, and persists accepted records using atomic JSON replacement.

## Live Demo and Tech Stack

This repository provides a runnable HTTP service for controlled local-network use. The default port is `65041`, and the process binds to `0.0.0.0`.

| Area | Implementation |
| --- | --- |
| Runtime | Node.js 22 with ECMAScript modules |
| HTTP service | Express 5 |
| Tests | Vitest and Supertest |
| Persistence | Atomic JSON file replacement |
| Delivery controls | GitHub Actions, static checks, and production dependency audit |

## Local Setup and Run Instructions

Use Node.js 22 or later.

```bash
git clone https://github.com/kholipha-ahmmad-al-amin/supplier-evidence-access-performance-failover-assurance-platform.git
cd supplier-evidence-access-performance-failover-assurance-platform
npm ci
npm run check
npm test
npm start
```

Confirm readiness from a second terminal:

```bash
curl http://127.0.0.1:65041/health
```

Submit an access-performance failover review as the evidence owner:

```bash
curl -X POST http://127.0.0.1:65041/access-performance-failover-reviews \
  -H 'content-type: application/json' \
  -H 'x-actor-id: supplier-evidence-owner' \
  -H 'x-actor-role: evidence_owner' \
  -H 'x-request-id: failover-submit-0001' \
  -d '{"supplierId":"SUP-838","evidenceReference":"EVD-838","failoverReference":"FLV-838-ACCESS-01","failoverScope":"access_gateway_failover"}'
```

Advance the record in order with `assessFailover`, `verifySwitch`, `validateRecovery`, `certifyFailover`, and `closeFailover`. Each transition is a `POST` to `/access-performance-failover-reviews/{id}/{action}` with a non-empty JSON `note`, a unique actor identifier, and the role required by that action.

Run `npm audit --omit=dev --audit-level=high` to evaluate production dependencies. This command evaluates production packages only. A fresh full installation may report a critical development dependency finding, so production-only and full-scope audit results should be communicated separately.

## System Documentation

### System Architecture Diagram

```mermaid
flowchart LR
  Client[Authorized LAN Client] --> API[Express HTTP Service]
  API --> Policy[Access Performance Failover Policy]
  Policy --> Store[Atomic JSON Store]
  Store --> File[(access-performance-failover-reviews.json)]
  API --> Health[Health Endpoint]
```

### Entity-Relationship Diagram

```mermaid
erDiagram
  ACCESS_PERFORMANCE_FAILOVER_REVIEW ||--o{ FAILOVER_EVENT : records
  ACCESS_PERFORMANCE_FAILOVER_REVIEW {
    string id
    string supplierId
    string evidenceReference
    string failoverReference
    string failoverScope
    string status
  }
  FAILOVER_EVENT {
    string type
    string actorId
    string requestId
    string note
    string at
  }
```

### Data Flow Diagram

```mermaid
flowchart TD
  Request[HTTP Request] --> Context[Extract actor and request identifier]
  Context --> InputCheck[Validate payload]
  InputCheck --> RoleCheck[Check required role]
  RoleCheck --> StateCheck[Check workflow state]
  StateCheck --> Event[Append access-performance failover event]
  Event --> AtomicWrite[Write temporary JSON then replace]
  AtomicWrite --> Response[Return access-performance failover review]
```

### Use Case Diagram

```mermaid
flowchart LR
  Owner[Evidence Owner] --> Submit[Submit Access Performance Failover Review]
  Analyst[Failover Assessment Analyst] --> Assess[Assess Failover]
  Verifier[Failover Switch Verifier] --> Verify[Verify Switch]
  Validator[Failover Recovery Validator] --> Validate[Validate Recovery]
  Authority[Failover Authority] --> Certify[Certify Failover]
  Registrar[Failover Registrar] --> Close[Close Failover]
```

### Sequence Diagram

```mermaid
sequenceDiagram
  participant Owner as Evidence Owner
  participant Service as Access Performance Failover Service
  participant Store as Atomic Store
  Owner->>Service: POST /access-performance-failover-reviews with actor headers
  Service->>Service: Validate input and evidence-owner role
  Service->>Store: Read current reviews
  Service->>Store: Atomically persist submitted review
  Store-->>Service: Write complete
  Service-->>Owner: 201 review record and request identifier
```

## Owner

Created and maintained by Kholipha Ahmmad Al-Amin.

Software Engineer and AI Specialist

Founder and CEO of EquiSaaS BD

Principal Consultant at AR IT Consultancy

Full Stack Developer and SaaS Product Builder

### Official links

Portfolio: https://kholipha-ahmmad-al-amin.equisaas-bd.com/

GitHub: https://github.com/kholipha-ahmmad-al-amin

LinkedIn: https://www.linkedin.com/in/kholipha-ahmmad-al-amin

X: https://x.com/al_amin5519

Facebook: https://www.facebook.com/kholipha.ahmmad.al.amin

Instagram: https://www.instagram.com/kholipha.ahmmad.al.amin

## Ownership

This project was created and is maintained by Kholipha Ahmmad Al-Amin.
