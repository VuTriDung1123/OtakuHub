import http from 'node:http';
import app from './app.js';
import { prisma } from './config/database.js';
import { env } from './config/env.js';
import { attachChatSocket } from './sockets/chatSocket.js';

const server = http.createServer(app);
const io = attachChatSocket(server);

server.listen(env.PORT, () => {
  console.log(
    `[OtakuHub API + Socket.IO] Running on http://127.0.0.1:${env.PORT} (${env.NODE_ENV}) | Cloudinary: ${env.isCloudinaryConfigured ? 'enabled' : 'local-fallback'}`,
  );
});

async function shutdown(signal) {
  console.log(`[OtakuHub API] Received ${signal}, shutting down...`);
  io.close();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
