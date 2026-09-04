import { Router } from 'express';
import multer from 'multer';
import { prisma } from '@repo/db';
import type { Prisma } from '@prisma/client';
import { ApiError, asyncHandler, ok, paramId, toPagination, requireAuth, type AuthRequest } from '@repo/backend';
import { parseCsvBuffer } from '../services/csv.service.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const csvRoutes = Router();

csvRoutes.post('/upload', requireAuth, upload.single('file'), asyncHandler(async (req: AuthRequest, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded', 'MISSING_FILE');

  const { result, companies } = parseCsvBuffer(req.file.buffer, req.file.originalname);
  const toJson = (value: unknown): Prisma.InputJsonValue => value as Prisma.InputJsonValue;
  const record = await prisma.csvUpload.create({
    data: {
      userId: req.user!.id,
      fileName: req.file.originalname,
      totalRows: result.totalRows,
      validRows: result.validRows,
      invalidRows: result.invalidRows,
      duplicates: result.duplicates,
      columns: toJson(result.columns),
      preview: toJson(result.preview),
      columnMapping: toJson(result.columnMapping),
      companies: toJson(companies),
    },
  });

  ok(res, { ...result, fileId: record.id }, 201);
}));

csvRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { skip, take } = toPagination(req.query);
  const where = { userId: req.user!.id };
  const [uploads, total] = await Promise.all([
    prisma.csvUpload.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.csvUpload.count({ where }),
  ]);
  ok(res, {
    data: uploads.map((u) => ({
      fileId: u.id,
      fileName: u.fileName,
      totalRows: u.totalRows,
      validRows: u.validRows,
      invalidRows: u.invalidRows,
      duplicates: u.duplicates,
      createdAt: u.createdAt.toISOString(),
    })),
    total,
  });
}));

csvRoutes.get('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const upload = await prisma.csvUpload.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!upload) throw new ApiError(404, 'Upload not found', 'NOT_FOUND');
  ok(res, {
    fileId: upload.id,
    fileName: upload.fileName,
    totalRows: upload.totalRows,
    validRows: upload.validRows,
    invalidRows: upload.invalidRows,
    duplicates: upload.duplicates,
    columns: (upload.columns as object[]) ?? [],
    preview: (upload.preview as object[]) ?? [],
    columnMapping: (upload.columnMapping as object[]) ?? [],
    createdAt: upload.createdAt.toISOString(),
  });
}));