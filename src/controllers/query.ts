import type { Request, Response } from 'express';
import { answerQuestion } from '../utils/rag.js';

export const queryDocuments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { question } = req.body;

  if (!question) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'question is required' },
    });
    return;
  }

  const { answer, sources } = await answerQuestion(req.user!.userId, question);

  res.status(200).json({
    success: true,
    data: { question, answer, sources },
    error: null,
  });
};
