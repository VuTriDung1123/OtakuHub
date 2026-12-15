import { AppError, asyncHandler } from '../../utils/errors.js';
import { processAndUploadImage } from './upload.service.js';

export const uploadImageController = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    throw new AppError(400, 'Vui lòng chọn tệp ảnh để tải lên', 'MISSING_FILE');
  }

  const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'posts';
  const result = await processAndUploadImage(req.file.buffer, folder);
  return res.status(201).json(result);
});
