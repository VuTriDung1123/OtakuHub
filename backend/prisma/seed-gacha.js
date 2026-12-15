import 'dotenv/config';
import { prisma } from '../src/config/database.js';
import { syncGachaDataset } from '../src/modules/gacha/gacha.service.js';
import { GACHA_SEED_DATA } from './data/gacha-seed-data.js';

async function main() {
  console.log('[Seed Gacha] Seeding Arknights: Endfield, Uma Musume, and Honkai: Star Rail...');
  const summary = await syncGachaDataset(GACHA_SEED_DATA);
  console.log(
    `[Seed Gacha] Done! Upserted ${summary.gamesUpserted} games and ${summary.charactersUpserted} characters.`,
  );
}

main()
  .catch(err => {
    console.error('[Seed Gacha] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
