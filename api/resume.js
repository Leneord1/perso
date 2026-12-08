/**
 * Vercel serverless resume ATS analyzer.
 * Env: GROQ_API_KEY (optional for JD semantic match), GROQ_MODEL (optional)
 */

import { analyze } from './lib/resume/analyze.js'
import { MAX_TEXT_CHARS } from './lib/resume/extract.js'
import {
  applyApiHeaders,
  exceedsBodyLimit,
  HttpError,
  HttpStatus,
  parseJsonBody,
  requireJsonContentType,
  requireMethod,
  RESUME_BODY_LIMIT,
  sendError,
  sendHttpError,
  sendOk,
} from './lib/httpErrors.js'

const MAX_FILE_BYTES = 2 * 1024 * 1024
const MAX_BASE64_CHARS = Math.ceil(MAX_FILE_BYTES / 3) * 4

/** Decode standard base64 after validating size and canonical form. */
function decodeBase64(value, label) {
  if (typeof value !== 'string' || !value.length) {
    return { error: `${label} must be a non-empty base64 string` }
  }
  if (value.length > MAX_BASE64_CHARS) {
    return { error: `${label} exceeds ${MAX_FILE_BYTES} byte limit` }
  }
  const buf = Buffer.from(value, 'base64')
  if (buf.toString('base64') !== value) {
    return { error: `Invalid base64 for ${label}` }
  }
  if (!buf.length) return { error: `${label} decoded to empty buffer` }
  if (buf.length > MAX_FILE_BYTES) {
    return { error: `${label} exceeds ${MAX_FILE_BYTES} byte limit` }
  }
  return { buffer: buf }
}

/**
 * Resolve pasted text or base64+filename into analyze input fields.
 * @returns {{ ok: true, fields: Record<string, unknown> } | { ok: false, error: string }}
 */
function resolveFileInput(body, {
  textKey,
  base64Key,
  filenameKey,
  textField,
  bufferField,
  filenameField,
  required,
}) {
  const text = body[textKey]
  if (typeof text === 'string' && text.trim()) {
    if (text.length > MAX_TEXT_CHARS) {
      return { ok: false, error: `${textKey} exceeds ${MAX_TEXT_CHARS} chars` }
    }
    return { ok: true, fields: { [textField]: text } }
  }

  if (body[base64Key] !== undefined || body[filenameKey] !== undefined) {
    const decoded = decodeBase64(body[base64Key], base64Key)
    if (decoded.error) return { ok: false, error: decoded.error }
    const filename = body[filenameKey]
    if (typeof filename !== 'string' || !filename.trim() || filename.length > 255 ||
        // Filenames are displayed in reports. Reject path separators and control characters.
        // eslint-disable-next-line no-control-regex
        /[\\/\u0000-\u001f\u007f]/u.test(filename)) {
      return { ok: false, error: `${filenameKey} must be a valid filename of up to 255 characters` }
    }
    return {
      ok: true,
      fields: {
        [bufferField]: decoded.buffer,
        [filenameField]: filename.trim(),
      },
    }
  }

  if (required) {
    return {
      ok: false,
      error: `Provide ${textKey} or ${base64Key} + ${filenameKey}`,
    }
  }
  return { ok: true, fields: {} }
}

export default async function handler(req, res) {
  applyApiHeaders(res)
  if (!requireMethod(req, res, 'POST')) return
  if (exceedsBodyLimit(req, RESUME_BODY_LIMIT)) {
    return sendError(res, HttpStatus.PAYLOAD_TOO_LARGE, 'Request body is too large')
  }
  if (!requireJsonContentType(req, res)) return

  const body = parseJsonBody(req)
  if (!body) {
    return sendError(res, HttpStatus.BAD_REQUEST, 'Invalid JSON body')
  }

  const resume = resolveFileInput(body, {
    textKey: 'resumeText',
    base64Key: 'resumeBase64',
    filenameKey: 'resumeFilename',
    textField: 'resumeText',
    bufferField: 'resumeBuffer',
    filenameField: 'resumeFilename',
    required: true,
  })
  if (!resume.ok) return sendError(res, HttpStatus.BAD_REQUEST, resume.error)

  const jd = resolveFileInput(body, {
    textKey: 'jdText',
    base64Key: 'jdBase64',
    filenameKey: 'jdFilename',
    textField: 'jdText',
    bufferField: 'jdBuffer',
    filenameField: 'jdFilename',
    required: false,
  })
  if (!jd.ok) return sendError(res, HttpStatus.BAD_REQUEST, jd.error)

  try {
    const report = await analyze({
      ...resume.fields,
      ...jd.fields,
      groqApiKey: process.env.GROQ_API_KEY,
      groqModel: process.env.GROQ_MODEL,
    })
    return sendOk(res, report)
  } catch (err) {
    if (err instanceof HttpError) return sendHttpError(res, err)
    return sendError(res, HttpStatus.INTERNAL_SERVER_ERROR, 'Resume analysis failed')
  }
}
