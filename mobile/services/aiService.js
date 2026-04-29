import { OpenAI } from 'openai';

const HF_TOKEN = process.env.EXPO_PUBLIC_HF_TOKEN || '';
const HF_MODEL =
  process.env.EXPO_PUBLIC_HF_MODEL ||
  'mistralai/Mistral-7B-Instruct-v0.2:featherless-ai';
const HF_DEBUG = (process.env.EXPO_PUBLIC_HF_DEBUG || '').toLowerCase() === 'true';

const client = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: HF_TOKEN,
});

function safeJsonStringify(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export async function sendToAI(prompt) {
  if (!HF_TOKEN) {
    return 'Error: missing Hugging Face token. Add EXPO_PUBLIC_HF_TOKEN to mobile/.env and restart Expo.';
  }

  if (HF_DEBUG) {
    // Intentionally do NOT log the token.
    console.log('[HF Router] Request', { model: HF_MODEL, baseURL: 'https://router.huggingface.co/v1' });
    console.log('[HF Router] Prompt chars', prompt?.length ?? 0);
  }

  try {
    const chatCompletion = await client.chat.completions.create({
      model: HF_MODEL,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = chatCompletion?.choices?.[0]?.message?.content;
    if (typeof text === 'string' && text.trim()) return text.trim();

    if (HF_DEBUG) {
      console.log('[HF Router] Unparsed completion', safeJsonStringify(chatCompletion));
    }
    return 'Sorry — I could not parse the model response.';
  } catch (err) {
    // The OpenAI SDK throws rich errors; log safely for debugging.
    console.error('[HF Router] Request failed');
    console.error(
      '[HF Router] Error details',
      safeJsonStringify({
        name: err?.name,
        message: err?.message,
        status: err?.status,
        code: err?.code,
        type: err?.type,
        // The SDK sometimes provides server payload under `error` or `response`.
        error: err?.error,
        response: err?.response,
      })
    );

    const status = err?.status ? ` (${err.status})` : '';
    return `Error${status}: ${err?.message || 'Request failed'}`;
  }
}