import dotenv from 'dotenv'; dotenv.config();
import OpenAI from 'openai';
const c = new OpenAI({ baseURL: 'https://api.tokenfactory.nebius.com/v1/', apiKey: process.env.NEBIUS_API_KEY });
try {
  const r = await c.chat.completions.create({ model: 'Qwen/Qwen3-32B', messages: [{ role: 'user', content: 'Say hi' }], max_tokens: 20 });
  console.log('OK', JSON.stringify(r.choices[0].message).slice(0,200));
} catch (e) { console.log('ERR', e.status, e.message); }
