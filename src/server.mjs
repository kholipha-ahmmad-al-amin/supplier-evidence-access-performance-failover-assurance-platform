import { resolve } from 'node:path';
import { createApp } from './app.mjs';
import { AccessPerformanceFailoverService } from './domain.mjs';
import { AtomicStore } from './store.mjs';

const portValue = process.env.PORT ?? '65041';
const port = Number(portValue);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  console.error('PORT must be an integer from 1024 through 65535');
  process.exit(1);
}

const service = new AccessPerformanceFailoverService(new AtomicStore(resolve('data/access-performance-failover-reviews.json')));
const server = createApp(service).listen(port, '0.0.0.0', () => console.log(`access-performance failover assurance service listening on 0.0.0.0:${port}`));
const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
