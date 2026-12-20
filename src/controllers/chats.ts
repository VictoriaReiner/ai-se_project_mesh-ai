import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Chat } from '../models/chat.js';
import { Message } from '../models/message.js';

export const createChat = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { title } = req.body;
  const userId = req.user!.userId;

  if (!title) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'title is required' },
    });
    return;
  }

  const chat = await Chat.create({ title, userId });

  res.status(201).json({ success: true, data: chat, error: null });
};

export const getChats = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;

  const chats = await Chat.find({ userId });

  res.status(200).json({ success: true, data: chats, error: null });
};

export const getChat = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const chatId = req.params.id;

  // An ID that isn't even in Mongo's format can't exist → 404
  if (!mongoose.isValidObjectId(chatId)) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'Chat not found' },
    });
    return;
  }

  // Must match BOTH the chat ID and the logged-in user
  const chat = await Chat.findOne({ _id: chatId, userId });

  if (!chat) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'Chat not found' },
    });
    return;
  }

  // Oldest message first (1 = ascending)
  const messages = await Message.find({ chatId: chat._id }).sort({
    createdAt: 1,
  });

  res
    .status(200)
    .json({ success: true, data: { chat, messages }, error: null });
};

export const deleteChat = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = req.user!.userId;
  const chatId = req.params.id;

  if (!mongoose.isValidObjectId(chatId)) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'Chat not found' },
    });
    return;
  }

  const chat = await Chat.findOne({ _id: chatId, userId });
  if (!chat) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'Chat not found' },
    });
    return;
  }

  await Message.deleteMany({ chatId: chat._id });
  await Chat.deleteOne({ _id: chat._id });

  res.status(200).json({
    success: true,
    data: { deleted: true },
    error: null,
  });
};
