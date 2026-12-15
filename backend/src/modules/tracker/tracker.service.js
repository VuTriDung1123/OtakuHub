import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/errors.js';

function clampProgress(progress, totalUnits) {
  const safe = Math.max(0, progress);
  if (typeof totalUnits === 'number' && totalUnits > 0) {
    return Math.min(safe, totalUnits);
  }
  return safe;
}

export async function listTrackers(userId, { mediaType, status } = {}) {
  const where = {
    userId,
    ...(mediaType ? { mediaType } : {}),
    ...(status ? { status } : {}),
  };

  return prisma.userMediaTracker.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
  });
}

export async function upsertTracker(userId, data) {
  const totalUnits = data.totalUnits ?? null;
  const progress = clampProgress(data.progress ?? 0, totalUnits);
  const status =
    totalUnits && progress >= totalUnits && data.status === 'IN_PROGRESS'
      ? 'COMPLETED'
      : data.status;

  return prisma.userMediaTracker.upsert({
    where: {
      userId_malId_mediaType: {
        userId,
        malId: data.malId,
        mediaType: data.mediaType,
      },
    },
    create: {
      userId,
      malId: data.malId,
      mediaType: data.mediaType,
      title: data.title,
      coverUrl: data.coverUrl ?? null,
      status,
      progress,
      totalUnits,
      personalScore: data.personalScore ?? null,
      note: data.note ?? null,
    },
    update: {
      title: data.title,
      coverUrl: data.coverUrl ?? undefined,
      status,
      progress,
      totalUnits,
      personalScore:
        data.personalScore !== undefined ? data.personalScore : undefined,
      note: data.note !== undefined ? data.note : undefined,
    },
  });
}

export async function updateTracker(id, userId, data) {
  const existing = await prisma.userMediaTracker.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy mục trong nhật ký', 'TRACKER_NOT_FOUND');
  }

  if (existing.userId !== userId) {
    throw new AppError(
      403,
      'Bạn không có quyền chỉnh sửa nhật ký của người khác',
      'FORBIDDEN',
    );
  }

  const nextTotalUnits =
    data.totalUnits !== undefined ? data.totalUnits : existing.totalUnits;

  let nextProgress = existing.progress;
  if (data.progress !== undefined) {
    nextProgress = clampProgress(data.progress, nextTotalUnits);
  } else if (data.incrementBy !== undefined) {
    nextProgress = clampProgress(
      existing.progress + data.incrementBy,
      nextTotalUnits,
    );
  }

  let nextStatus = data.status ?? existing.status;
  if (
    data.status === undefined &&
    data.incrementBy &&
    data.incrementBy > 0 &&
    nextTotalUnits &&
    nextProgress >= nextTotalUnits
  ) {
    nextStatus = 'COMPLETED';
  } else if (
    data.status === undefined &&
    data.incrementBy &&
    data.incrementBy > 0 &&
    existing.status === 'PLAN_TO'
  ) {
    nextStatus = 'IN_PROGRESS';
  }

  return prisma.userMediaTracker.update({
    where: { id },
    data: {
      status: nextStatus,
      progress: nextProgress,
      totalUnits: nextTotalUnits,
      personalScore:
        data.personalScore !== undefined
          ? data.personalScore
          : existing.personalScore,
      note: data.note !== undefined ? data.note : existing.note,
    },
  });
}

export async function deleteTracker(id, userId) {
  const existing = await prisma.userMediaTracker.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy mục trong nhật ký', 'TRACKER_NOT_FOUND');
  }

  if (existing.userId !== userId) {
    throw new AppError(
      403,
      'Bạn không có quyền xóa nhật ký của người khác',
      'FORBIDDEN',
    );
  }

  await prisma.userMediaTracker.delete({ where: { id } });
  return { deleted: true, id };
}
