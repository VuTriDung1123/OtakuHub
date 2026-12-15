import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { io as ioClient } from 'socket.io-client';
import request from 'supertest';
import { GACHA_SEED_DATA } from '../prisma/data/gacha-seed-data.js';
import app from '../src/app.js';
import { prisma } from '../src/config/database.js';
import { syncGachaDataset } from '../src/modules/gacha/gacha.service.js';
import { attachChatSocket } from '../src/sockets/chatSocket.js';

async function checkDbReachable() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

test('Full E2E + IDOR Security Suite (runs when PostgreSQL is reachable)', async t => {
  const dbReady = await checkDbReachable();
  if (!dbReady) {
    t.skip('PostgreSQL is not running locally; start Docker Compose or Postgres to run DB E2E tests.');
    return;
  }

  const suffix = Date.now().toString(36);
  const userAEmail = `e2e_a_${suffix}@otakuhub.test`;
  const userBEmail = `e2e_b_${suffix}@otakuhub.test`;
  const createdUserIds = [];

  try {
    // 1. Register User A & User B
    const regA = await request(app).post('/api/auth/register').send({
      username: `alice_${suffix}`,
      email: userAEmail,
      password: 'Password123',
    });
    assert.equal(regA.status, 201);
    createdUserIds.push(regA.body.user.id);

    const regB = await request(app).post('/api/auth/register').send({
      username: `bob_${suffix}`,
      email: userBEmail,
      password: 'Password123',
    });
    assert.equal(regB.status, 201);
    createdUserIds.push(regB.body.user.id);

    const tokenA = regA.body.accessToken;
    const refreshA1 = regA.body.refreshToken;
    const tokenB = regB.body.accessToken;

    // 2. Refresh Token Rotation + Reuse Detection
    const rotated = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: refreshA1 });
    assert.equal(rotated.status, 200);
    assert.ok(rotated.body.refreshToken !== refreshA1);

    // Reusing old revoked refresh token must trigger TOKEN_REUSE_DETECTED (401) and revoke newer token too
    const reuseAttempt = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: refreshA1 });
    assert.equal(reuseAttempt.status, 401);
    assert.equal(reuseAttempt.body.error.code, 'TOKEN_REUSE_DETECTED');

    const newerTokenAfterReuse = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: rotated.body.refreshToken });
    assert.equal(newerTokenAfterReuse.status, 401);

    // 3. Social Post + Like + Comment + IDOR ownership test
    const postRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        content: 'Review Arknights Endfield siêu cuốn!',
        category: 'GACHA_FLEX',
        imageUrls: [],
      });
    assert.equal(postRes.status, 201);
    const postId = postRes.body.post.id;

    // IDOR: User B cannot delete User A's post -> 403
    const idorDeletePost = await request(app)
      .delete(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(idorDeletePost.status, 403);

    const likeRes = await request(app)
      .post(`/api/posts/${postId}/like`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(likeRes.status, 200);
    assert.equal(likeRes.body.likesCount, 1);

    // 4. Tracker upsert + quick +1 + IDOR test
    const trackRes = await request(app)
      .post('/api/tracker')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        malId: 52991,
        mediaType: 'ANIME',
        title: 'Sousou no Frieren',
        status: 'IN_PROGRESS',
        progress: 27,
        totalUnits: 28,
      });
    assert.equal(trackRes.status, 201);
    const trackerId = trackRes.body.item.id;

    // IDOR: User B cannot patch User A's tracker -> 403
    const idorTracker = await request(app)
      .patch(`/api/tracker/${trackerId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ incrementBy: 1 });
    assert.equal(idorTracker.status, 403);

    // User A +1 reaches 28/28 -> auto COMPLETED
    const incRes = await request(app)
      .patch(`/api/tracker/${trackerId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ incrementBy: 1 });
    assert.equal(incRes.status, 200);
    assert.equal(incRes.body.item.progress, 28);
    assert.equal(incRes.body.item.status, 'COMPLETED');

    // 5. Gacha Wiki seed & filter query
    await syncGachaDataset(GACHA_SEED_DATA);
    const gamesRes = await request(app).get('/api/wiki/games');
    assert.equal(gamesRes.status, 200);
    assert.ok(gamesRes.body.games.length >= 3);

    const hsrChars = await request(app).get(
      '/api/wiki/games/honkai-star-rail/characters?rarity=5',
    );
    assert.equal(hsrChars.status, 200);
    assert.ok(hsrChars.body.characters.every(c => c.rarity === 5));

    // 6. Real-time Chat 1-1 via Socket.IO
    const convRes = await request(app)
      .post('/api/conversations')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ isGroup: false, participantId: regB.body.user.id });
    assert.equal(convRes.status, 201);
    const conversationId = convRes.body.conversation.id;

    const server = http.createServer(app);
    const io = attachChatSocket(server);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const url = `http://127.0.0.1:${port}`;

    try {
      const sockA = ioClient(url, { auth: { token: tokenA }, transports: ['websocket'] });
      const sockB = ioClient(url, { auth: { token: tokenB }, transports: ['websocket'] });
      await Promise.all([
        new Promise(r => sockA.on('connect', r)),
        new Promise(r => sockB.on('connect', r)),
      ]);

      await new Promise(r => sockA.emit('join_conversation', { conversationId }, r));
      await new Promise(r => sockB.emit('join_conversation', { conversationId }, r));

      const receivedPromise = new Promise(resolve => {
        sockB.once('receive_message', resolve);
      });
      const sendAck = await new Promise(resolve => {
        sockA.emit(
          'send_message',
          { conversationId, content: 'Hello from Endfield!' },
          resolve,
        );
      });
      assert.equal(sendAck.ok, true);

      const received = await receivedPromise;
      assert.equal(received.messageObject.content, 'Hello from Endfield!');

      sockA.close();
      sockB.close();
    } finally {
      io.close();
      await new Promise(resolve => server.close(resolve));
    }
  } finally {
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
    }
    await prisma.$disconnect();
  }
});
