import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { GACHA_SEED_DATA } from '../prisma/data/gacha-seed-data.js';
import { assertSafeExternalSyncUrl } from '../scripts/sync-gacha.js';
import app from '../src/app.js';
import { gachaDatasetSchema } from '../src/modules/gacha/gacha.schema.js';

test('Gacha seed dataset validates cleanly with 3 required games (Endfield, Uma Musume, HSR)', () => {
  const parsed = gachaDatasetSchema.parse(GACHA_SEED_DATA);
  assert.equal(parsed.length, 3);
  const slugs = parsed.map(g => g.slug);
  assert.deepEqual(slugs, [
    'arknights-endfield',
    'uma-musume',
    'honkai-star-rail',
  ]);
  const totalChars = parsed.reduce((acc, g) => acc + g.characters.length, 0);
  assert.ok(totalChars >= 24, `Expected >= 24 seeded characters, got ${totalChars}`);
});

test('sync-gacha blocks non-HTTPS and private/SSRF URLs', () => {
  assert.throws(() => assertSafeExternalSyncUrl('http://example.com/gacha.json'));
  assert.throws(() => assertSafeExternalSyncUrl('https://127.0.0.1/gacha.json'));
  assert.throws(() => assertSafeExternalSyncUrl('https://localhost:4000/data.json'));
  assert.throws(() => assertSafeExternalSyncUrl('https://192.168.1.5/data.json'));
  assert.equal(
    assertSafeExternalSyncUrl('https://raw.githubusercontent.com/org/repo/main/gacha.json'),
    'https://raw.githubusercontent.com/org/repo/main/gacha.json',
  );
});

test('GET /api/wiki/characters/:id rejects non-numeric ID', async () => {
  const res = await request(app).get('/api/wiki/characters/not-a-number');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('GET /api/wiki/games/:slug/characters rejects invalid slug characters', async () => {
  const res = await request(app).get('/api/wiki/games/BAD_SLUG!/characters');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});
