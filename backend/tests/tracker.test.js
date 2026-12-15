import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { signAccessToken } from '../src/utils/jwt.js';

const testToken = signAccessToken({
  id: '33333333-3333-4333-8333-333333333333',
  username: 'tester_tracker',
});

test('GET /api/tracker requires authentication', async () => {
  const res = await request(app).get('/api/tracker');
  assert.equal(res.status, 401);
});

test('POST /api/tracker rejects out-of-range personalScore (> 10)', async () => {
  const res = await request(app)
    .post('/api/tracker')
    .set('Authorization', `Bearer ${testToken}`)
    .send({
      malId: 52991,
      mediaType: 'ANIME',
      title: 'Sousou no Frieren',
      status: 'IN_PROGRESS',
      progress: 12,
      personalScore: 15,
    });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('POST /api/tracker rejects negative progress', async () => {
  const res = await request(app)
    .post('/api/tracker')
    .set('Authorization', `Bearer ${testToken}`)
    .send({
      malId: 52991,
      mediaType: 'ANIME',
      title: 'Sousou no Frieren',
      status: 'IN_PROGRESS',
      progress: -2,
    });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('PATCH /api/tracker/:id rejects invalid UUID', async () => {
  const res = await request(app)
    .patch('/api/tracker/invalid-id')
    .set('Authorization', `Bearer ${testToken}`)
    .send({ incrementBy: 1 });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});
