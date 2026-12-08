import { Document } from '../models/document.js';
import { Chunk } from '../models/chunk.js';
import { createEmbedding } from './embeddings.js';
import { rankBySimilarity } from './vector-search.js';
import { getClient, LLM_MODEL, buildContext } from './openai-client.js';

type RagResult = {
  answer: string;
  sources: { chunkId: string; documentId: string; score: number }[];
};

export const answerQuestion = async (
  userId: string,
  question: string,
): Promise<RagResult> => {
  // 1. Only this user's documents
  const userDocs = await Document.find({ userId }, '_id');
  const docIds = userDocs.map((d) => d._id);

  // 2. Only chunks that belong to those documents
  const chunkRecords = await Chunk.find({ documentId: { $in: docIds } });
  const chunks = chunkRecords.map((c) => ({
    id: String(c._id),
    documentId: String(c.documentId),
    text: c.text,
    embedding: c.embedding,
  }));

  // 3. Turn the question into numbers, find the 5 closest chunks
  const queryEmbedding = await createEmbedding(question);
  const ranked = rankBySimilarity(queryEmbedding, chunks, 5);
  const context = buildContext(ranked);

  // 4. Ask the AI, giving it ONLY those chunks as context
  const completion = await getClient().chat.completions.create({
    model: LLM_MODEL,
    messages: [
      {
        role: 'system',
        content:
          'Answer the question using only the provided context. If the context does not contain the answer, say you could not find it in the documents.',
      },
      {
        role: 'user',
        content: `Context:\n${context}\n\nQuestion: ${question}`,
      },
    ],
  });

  // 5. Qwen sometimes "thinks out loud" inside <think> tags, so remove that part
  const raw = completion.choices[0]?.message?.content ?? '';
  const answer = raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

  return {
    answer,
    sources: ranked.map((c) => ({
      chunkId: c.id,
      documentId: c.documentId,
      score: c.score,
    })),
  };
};
