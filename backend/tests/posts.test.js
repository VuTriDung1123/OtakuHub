import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { signAccessToken } from '../src/utils/jwt.js';

const testToken = signAccessToken({
  id: '22222222-2222-4222-8222-222222222222',
  username: 'tester_social',
});

test('GET /api/posts requires authentication', async () => {
  const res = await request(app).get('/api/posts');
  assert.equal(res.status, 401);
});

test('POST /api/posts rejects more than 4 image URLs', async () => {
  const res = await request(app)
    .post('/api/posts')
    .set('Authorization', `Bearer ${testToken}`)
    .send({
      content: 'Too many images',
      category: 'FANART',
      imageUrls: [
        'https://example.com/1.jpg',
        'https://example.com/2.jpg',
        'https://example.com/3.jpg',
        'https://example.com/4.jpg',
        'https://example.com/5.jpg',
      ],
    });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('POST /api/posts rejects non-http(s) image URLs (XSS/javascript: protection)', async () => {
  const res = await request(app)
    .post('/api/posts')
    .set('Authorization', `Bearer ${testToken}`)
    .send({
      content: 'Malicious URL test',
      category: 'GENERAL',
      imageUrls: ['javascript:alert(1)'],
    });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('DELETE /api/posts/:id rejects malformed UUID params', async () => {
  const res = await request(app)
    .delete('/api/posts/not-a-uuid')
    .set('Authorization', `Bearer ${testToken}`);
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});
