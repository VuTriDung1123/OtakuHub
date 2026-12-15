import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { prisma } from '../src/config/database.js';
import { syncGachaDataset } from '../src/modules/gacha/gacha.service.js';
import { GACHA_SEED_DATA } from '../prisma/data/gacha-seed-data.js';

const PRIVATE_HOST_REGEX =
  /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|::1|\[::1\])/i;

export function assertSafeExternalSyncUrl(rawUrl) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('Sync URL must use HTTPS');
  }
  if (PRIVATE_HOST_REGEX.test(parsed.hostname)) {
    throw new Error('Sync URL cannot target local or private network hosts');
  }
  return parsed.toString();
}

async function loadDatasetFromArgs(argv) {
  const fileIndex = argv.indexOf('--file');
  if (fileIndex !== -1 && argv[fileIndex + 1]) {
    const filePath = path.resolve(process.cwd(), argv[fileIndex + 1]);
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  }

  const urlIndex = argv.indexOf('--url');
  if (urlIndex !== -1 && argv[urlIndex + 1]) {
    const safeUrl = assertSafeExternalSyncUrl(argv[urlIndex + 1]);
    const res = await fetch(safeUrl, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) {
      throw new Error(`Failed to fetch community JSON: HTTP ${res.status}`);
    }
    return res.json();
  }

  return GACHA_SEED_DATA;
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  loadDatasetFromArgs(process.argv.slice(2))
    .then(dataset => syncGachaDataset(dataset))
    .then(summary => {
      console.log(
        `[Sync Gacha] Synced ${summary.gamesUpserted} games & ${summary.charactersUpserted} characters.`,
      );
    })
    .catch(err => {
      console.error('[Sync Gacha] Failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
