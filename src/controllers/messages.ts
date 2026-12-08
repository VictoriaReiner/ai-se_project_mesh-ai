import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Chat } from '../models/chat.js';
import { Message } from '../models/message.js';
import { answerQuestion } from '../utils/rag.js';

export const createMessage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { question } = req.body;
  const chatId = req.params.id;
  const userId = req.user!.userId;

  // 1. Question is required
  if (!question) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'question is required' },
    });
    return;
  }

  // 2. Chat must exist AND belong to this user
  const chat = mongoose.isValidObjectId(chatId)
    ? await Chat.findOne({ _id: chatId, userId })
    : null;

  if (!chat) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'Chat not found' },
    });
    return;
  }

  // 3. Same RAG pipeline as /query
  const { answer } = await answerQuestion(userId, question);

  // 4. Save both sides of the conversation
  const userMessage = await Message.create({
    chatId: chat._id,
    role: 'user',
    content: question,
  });
  const assistantMessage = await Message.create({
    chatId: chat._id,
    role: 'assistant',
    content: answer,
  });

  res.status(201).json({
    success: true,
    data: [userMessage, assistantMessage],
    error: null,
  });
};
