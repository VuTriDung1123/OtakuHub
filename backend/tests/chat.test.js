import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { io as ioClient } from 'socket.io-client';
import request from 'supertest';
import app from '../src/app.js';
import { attachChatSocket, getOnlineUserIds } from '../src/sockets/chatSocket.js';
import { signAccessToken } from '../src/utils/jwt.js';

const validToken = signAccessToken({
  id: '44444444-4444-4444-8444-444444444444',
  username: 'sakura_chat',
});

test('GET /api/conversations requires authentication', async () => {
  const res = await request(app).get('/api/conversations');
  assert.equal(res.status, 401);
});

test('POST /api/conversations validates group chat payload', async () => {
  const res = await request(app)
    .post('/api/conversations')
    .set('Authorization', `Bearer ${validToken}`)
    .send({
      isGroup: true,
      name: 'A',
      memberIds: [],
    });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('Socket.IO rejects unauthenticated handshake and accepts valid JWT + tracks presence', async () => {
  const server = http.createServer(app);
  const io = attachChatSocket(server);

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Unauthenticated connection must be rejected
    await new Promise((resolve, reject) => {
      const unauthSocket = ioClient(baseUrl, {
        transports: ['websocket'],
        reconnection: false,
      });
      unauthSocket.on('connect', () => {
        unauthSocket.close();
        reject(new Error('Unauthenticated socket should not connect'));
      });
      unauthSocket.on('connect_error', err => {
        assert.equal(err.message, 'UNAUTHORIZED');
        unauthSocket.close();
        resolve();
      });
    });

    // 2. Authenticated connection succeeds and updates online presence
    const authSocket = ioClient(baseUrl, {
      auth: { token: validToken },
      transports: ['websocket'],
      reconnection: false,
    });

    await new Promise((resolve, reject) => {
      authSocket.on('connect', resolve);
      authSocket.on('connect_error', reject);
    });

    assert.equal(
      getOnlineUserIds().has('44444444-4444-4444-8444-444444444444'),
      true,
    );

    // 3. Invalid conversationId join returns ok: false ack
    const ack = await new Promise(resolve => {
      authSocket.emit('join_conversation', { conversationId: 'invalid-uuid' }, resolve);
    });
    assert.equal(ack.ok, false);

    authSocket.close();
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.equal(
      getOnlineUserIds().has('44444444-4444-4444-8444-444444444444'),
      false,
    );
  } finally {
    io.close();
    await new Promise(resolve => server.close(resolve));
  }
});
