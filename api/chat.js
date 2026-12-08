/**
 * Vercel serverless proxy → Groq chat completions.
 * Env: GROQ_API_KEY (required), GROQ_MODEL (optional)
 */
import {
  applyApiHeaders,
  CHAT_BODY_LIMIT,
  exceedsBodyLimit,
  HttpStatus,
  parseJsonBody,
  requireJsonContentType,
  requireMethod,
  sendError,
  sendOk,
} from './lib/httpErrors.js'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_MODEL = 'openai/gpt-oss-20b'
const MAX_MESSAGES = 40
const MAX_CONTENT_CHARS = 4000

function sanitizeMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return null
  if (messages.length > MAX_MESSAGES) return null

  const cleaned = []
  for (const m of messages) {
    if (!m || typeof m !== 'object') return null
    const role = m.role
    const content = m.content
    if (role !== 'system' && role !== 'user' && role !== 'assistant') return null
    if (typeof content !== 'string') return null
    if (content.length > MAX_CONTENT_CHARS) return null
    cleaned.push({ role, content })
  }
  return cleaned
}

export default async function handler(req, res) {
  applyApiHeaders(res)
  if (!requireMethod(req, res, 'POST')) return
  if (exceedsBodyLimit(req, CHAT_BODY_LIMIT)) {
    return sendError(res, HttpStatus.PAYLOAD_TOO_LARGE, 'Request body is too large')
  }
  if (!requireJsonContentType(req, res)) return

  const apiKey = (process.env.GROQ_API_KEY || '').trim()
  if (!apiKey) {
    return sendError(
      res,
      HttpStatus.SERVICE_UNAVAILABLE,
      'Chat service is unavailable',
    )
  }

  const body = parseJsonBody(req)
  if (!body) {
    return sendError(res, HttpStatus.BAD_REQUEST, 'Invalid JSON body')
  }

  const model = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim()
  const messages = sanitizeMessages(body.messages)
  if (!messages) {
    return sendError(
      res,
      HttpStatus.BAD_REQUEST,
      `messages must be a non-empty array (max ${MAX_MESSAGES}) of {role, content} with content ≤ ${MAX_CONTENT_CHARS} chars`,
    )
  }

  let content
  try {
    const upstream = await fetch(GROQ_URL, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        max_completion_tokens: 2048,
      }),
    })
    if (!upstream.ok) {
      await upstream.body?.cancel()
      return sendError(res, HttpStatus.BAD_GATEWAY, 'Chat service request failed')
    }
    const data = await upstream.json()
    content = data?.choices?.[0]?.message?.content
    if (typeof content !== 'string') {
      return sendError(res, HttpStatus.BAD_GATEWAY, 'Invalid chat service response')
    }
  } catch {
    return sendError(res, HttpStatus.BAD_GATEWAY, 'Chat service request failed')
  }
  // Keep Ollama-shaped payload so existing clients keep working
  return sendOk(res, {
    message: {
      role: 'assistant',
      content,
    },
  })
}
