/**
 * Local development MongoDB without Docker:  npm run dev:db  (also started by `npm run dev`)
 *
 * Runs a single-node replica set "rs0" (transactions need one) using the MongoDB binary
 * bundled with mongodb-memory-server. Data is kept in .data/mongo, so it survives restarts.
 *
 * The port is taken from MONGODB_URI when it points at this machine, e.g.
 *   MONGODB_URI=mongodb://127.0.0.1:27018/stockflow?replicaSet=rs0&directConnection=true
 * (27018 avoids clashing with a standalone MongoDB Windows service on 27017).
 * If MONGODB_URI points elsewhere (Atlas), or the port is already taken (Docker
 * `npm run db:up`), this script stays idle and the API uses that server.
 */
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

function localPort(uri) {
  const m = /^mongodb:\/\/(?:[^@/]*@)?(127\.0\.0\.1|localhost)(?::(\d+))?[/?]/.exec(uri || '');
  return m ? Number(m[2] || 27017) : null;
}
const port = localPort(process.env.MONGODB_URI);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dbPath = path.join(root, '.data', 'mongo');

function portInUse(p) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port: p });
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
}

const idle = () => setInterval(() => {}, 1 << 30); // keep `concurrently -k` from stopping the others

if (port === null) {
  console.log('MONGODB_URI does not point at this machine; not starting a local database.');
  idle();
} else if (await portInUse(port)) {
  console.log(`MongoDB already running on port ${port}; using it.`);
  idle();
} else {
  fs.mkdirSync(dbPath, { recursive: true });
  const replSet = await MongoMemoryReplSet.create({
    replSet: { name: 'rs0', count: 1, storageEngine: 'wiredTiger' },
    instanceOpts: [{ port, ip: '127.0.0.1', dbPath, storageEngine: 'wiredTiger' }],
  });
  console.log(`Dev MongoDB (replica set rs0) ready on mongodb://127.0.0.1:${port} — data in .data/mongo`);

  const stop = async () => {
    await replSet.stop({ doCleanup: false });
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
