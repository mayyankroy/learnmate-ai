import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = process.env.PORT || 8080;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) }));

app.post('/api/tutor', async (req, res) => {
  const { question, subject = 'General', level = 'Beginner', history = [] } = req.body || {};
  if (typeof question !== 'string' || !question.trim() || question.length > 4000) {
    return res.status(400).json({ error: 'Enter a question up to 4,000 characters.' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.json({ mode: 'demo', answer: `**Let's understand ${question.trim()}**\n\nI’m currently in Demo Tutor mode because no Gemini API key is configured on the server. Here’s a study approach:\n\n1. **Start with the core idea:** Break the question into the smallest concept.\n2. **Connect it to an example:** Find a familiar, real-world situation that uses the same idea.\n3. **Check your understanding:** Explain the idea back in your own words, then try one practice question.\n\n**Quick check:** What part of “${question.trim()}” feels least clear right now?`, notice: 'Demo response — connect a Gemini API key on the server to enable live AI.' });
  }
  try {
    const contents = [...(Array.isArray(history) ? history.slice(-8) : []).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.text || '').slice(0, 4000) }] })), { role: 'user', parts: [{ text: `You are LearnMate, a patient and precise learning companion. Subject: ${subject}. Learner level: ${level}. Teach, do not just give an answer. Use simple language, a short step-by-step explanation, one concrete example, then one Socratic check-for-understanding question. If the learner's prompt is ambiguous, ask a clarifying question. Be accurate and admit uncertainty. Keep the answer concise and readable. Learner asks: ${question.trim()}` }] }];
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents, generationConfig: { temperature: 0.55, maxOutputTokens: 750 } })
    });
    const payload = await response.json();
    if (!response.ok) return res.status(502).json({ error: payload?.error?.message || 'The AI provider could not answer. Try again.' });
    const answer = payload?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n').trim();
    if (!answer) return res.status(502).json({ error: 'The AI returned an empty response. Try again.' });
    return res.json({ mode: 'live', answer });
  } catch (error) {
    console.error('Tutor request failed:', error?.message);
    return res.status(502).json({ error: 'Could not reach the AI service. Check server connectivity and try again.' });
  }
});

app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));
app.listen(PORT, '0.0.0.0', () => console.log(`LearnMate AI listening on ${PORT}`));
