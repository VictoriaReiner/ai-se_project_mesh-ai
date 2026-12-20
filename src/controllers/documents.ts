import type { Request, Response } from 'express';
import { readFile, unlink } from 'fs/promises';
import { PDFParse } from 'pdf-parse';
import { Document } from '../models/document.js';
import { Chunk } from '../models/chunk.js';
import { chunkText } from '../utils/chunk.js';
import { createEmbedding } from '../utils/embeddings.js';
import mongoose from 'mongoose';

export const uploadDocument = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = req.user!.userId;

  // 1. No file attached → 400
  if (!req.file) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'file is required' },
    });
    return;
  }

  // 2. Read the uploaded PDF from disk and pull out its text
  const buffer = await readFile(req.file.path);
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  await parser.destroy();

  // 3. Save a record of the document
  const document = await Document.create({
    title: req.body.title || req.file.originalname,
    fileName: req.file.originalname,
    userId,
  });

  // 4. Split into 500-character chunks
  const chunks = chunkText(result.text);

  // 5. Embed every chunk and save it (all at the same time)
  await Promise.all(
    chunks.map(async (text) => {
      const embedding = await createEmbedding(text);
      return Chunk.create({ documentId: document._id, text, embedding });
    }),
  );

  // 6. Delete the uploaded file
  await unlink(req.file.path);

  res.status(201).json({ success: true, data: document, error: null });
};

export const getDocuments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = req.user!.userId;

  const documents = await Document.find({ userId });

  res.status(200).json({ success: true, data: documents, error: null });
};

export const getDocumentById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = req.user!.userId;
  const documentId = req.params.id;

  if (!mongoose.isValidObjectId(documentId)) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'document not found' },
    });
    return;
  }

  const document = await Document.findOne({ _id: documentId, userId });

  if (!document) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'document not found' },
    });
    return;
  }

  res.status(200).json({ success: true, data: document, error: null });
};

export const deleteDocument = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = req.user!.userId;
  const documentId = req.params.id;

  if (!mongoose.isValidObjectId(documentId)) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'document not found' },
    });
    return;
  }

  const document = await Document.findOne({ _id: documentId, userId });
  if (!document) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'document not found' },
    });
    return;
  }

  await Chunk.deleteMany({ documentId: document._id });
  await Document.deleteOne({ _id: document._id });

  res.status(200).json({
    success: true,
    data: { deleted: true },
    error: null,
  });
};
