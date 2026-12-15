import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { cloudinary } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';
import { assertValidImageBuffer } from '../../middlewares/uploadMiddleware.js';
import { AppError } from '../../utils/errors.js';

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const ALLOWED_FOLDERS = new Set(['posts', 'avatars', 'covers', 'chat', 'groups']);

export async function processAndUploadImage(fileBuffer, folder = 'posts') {
  assertValidImageBuffer(fileBuffer);

  const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : 'posts';

  // Re-encode with sharp: strips EXIF GPS/device metadata and constrains resolution
  let optimizedBuffer;
  try {
    optimizedBuffer = await sharp(fileBuffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new AppError(400, 'Tệp hình ảnh bị lỗi hoặc không thể xử lý', 'CORRUPT_IMAGE');
  }

  if (env.isCloudinaryConfigured) {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `${env.CLOUDINARY_FOLDER}/${safeFolder}`,
          resource_type: 'image',
          format: 'webp',
        },
        (error, uploaded) => {
          if (error) {
            return reject(error);
          }
          return resolve(uploaded);
        },
      );
      uploadStream.end(optimizedBuffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
    };
  }

  // Safe local dev fallback when CLOUDINARY_API_KEY / SECRET are not set yet
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const fileName = `${safeFolder}-${crypto.randomUUID()}.webp`;
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, fileName), optimizedBuffer);

  return {
    url: `${env.PUBLIC_BASE_URL.replace(/\/$/, '')}/uploads/${fileName}`,
    publicId: fileName,
    provider: 'local',
  };
}
