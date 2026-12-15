import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import {
  assertValidImageBuffer,
  detectImageFormat,
} from '../src/middlewares/uploadMiddleware.js';
import {
  hashToken,
  parseDurationMs,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../src/utils/jwt.js';

test('GET /api/health returns ok status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'otakuhub-backend');
});

test('JWT utils sign, verify, hash, and enforce token type separation', () => {
  const user = { id: '11111111-1111-4111-8111-111111111111', username: 'sakura' };
  const access = signAccessToken(user);
  const refresh = signRefreshToken(user);

  const decodedAccess = verifyAccessToken(access);
  assert.equal(decodedAccess.sub, user.id);
  assert.equal(decodedAccess.type, 'access');

  const decodedRefresh = verifyRefreshToken(refresh);
  assert.equal(decodedRefresh.sub, user.id);
  assert.equal(decodedRefresh.type, 'refresh');

  // Access token must NOT verify as refresh token and vice versa
  assert.throws(() => verifyRefreshToken(access));
  assert.throws(() => verifyAccessToken(refresh));

  assert.equal(hashToken('abc').length, 64);
  assert.equal(parseDurationMs('14d'), 14 * 24 * 60 * 60 * 1000);
});

test('Auth endpoints reject weak payloads with 400 validation error', async () => {
  const res = await request(app).post('/api/auth/register').send({
    username: 'a',
    email: 'invalid-email',
    password: '123',
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const res = await request(app).get('/api/users/me');
  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'UNAUTHORIZED');
});

test('Image magic-byte check rejects spoofed non-image files', () => {
  const fakeScript = Buffer.from('<script>alert(1)</script>'.padEnd(32, ' '));
  assert.equal(detectImageFormat(fakeScript), null);
  assert.throws(() => assertValidImageBuffer(fakeScript));

  const validPngHeader = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  assert.equal(detectImageFormat(validPngHeader), 'png');
});
