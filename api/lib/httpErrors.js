/**
 * Shared HTTP error handling for Vercel serverless routes.
 *
 * Status codes follow RFC 9110. Bodies follow RFC 9457 (Problem Details)
 * and also include `error` so existing clients that read that field keep working.
 */

/** @type {Readonly<Record<string, number>>} */
export const HttpStatus = Object.freeze({
  OK: 200,
  BAD_REQUEST: 400,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  METHOD_NOT_ALLOWED: 405,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
})

/** Reason phrases for the statuses this API actually returns. */
const STATUS_TITLES = Object.freeze({
  200: 'OK',
  400: 'Bad Request',
  413: 'Content Too Large',
  415: 'Unsupported Media Type',
  405: 'Method Not Allowed',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
})

export class HttpError extends Error {
  /**
   * @param {number} status RFC 9110 status code
   * @param {string} detail Human-readable explanation
   * @param {{ allow?: string }} [options]
   */
  constructor(status, detail, options = {}) {
    super(detail)
    this.name = 'HttpError'
    this.status = status
    this.allow = options.allow
  }
}

/** Security and cache headers applied to every API response. */
export function applyApiHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')
}

export const CHAT_BODY_LIMIT = 1024 * 1024
export const RESUME_BODY_LIMIT = 6 * 1024 * 1024

export function exceedsBodyLimit(req, limit) {
  return Number(req.headers?.['content-length']) > limit ||
    (typeof req.body === 'string' && Buffer.byteLength(req.body) > limit)
}

export function requireJsonContentType(req, res) {
  const mediaType = req.headers?.['content-type']?.split(';', 1)[0].trim().toLowerCase()
  if (mediaType === 'application/json') return true
  sendError(res, HttpStatus.UNSUPPORTED_MEDIA_TYPE, 'Content-Type must be application/json')
  return false
}

/**
 * Parse a JSON request body. Returns null when the payload is not valid JSON.
 * @param {{ body?: unknown }} req
 */
export function parseJsonBody(req) {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    return body && typeof body === 'object' && !Array.isArray(body) && !Buffer.isBuffer(body)
      ? body
      : null
  } catch {
    return null
  }
}

/**
 * @param {import('http').ServerResponse & { status: Function, json: Function }} res
 * @param {number} status
 * @param {string} detail
 * @param {{ allow?: string }} [options]
 */
export function sendError(res, status, detail, options = {}) {
  const code = Number.isInteger(status) ? status : HttpStatus.INTERNAL_SERVER_ERROR
  if (options.allow) {
    res.setHeader('Allow', options.allow)
  }
  return res.status(code).json({
    type: 'about:blank',
    title: STATUS_TITLES[code] || 'Error',
    status: code,
    detail,
    error: detail,
  })
}

/**
 * @param {import('http').ServerResponse & { status: Function, json: Function }} res
 * @param {unknown} err
 */
export function sendHttpError(res, err) {
  if (err instanceof HttpError) {
    return sendError(res, err.status, err.message, { allow: err.allow })
  }
  return sendError(res, HttpStatus.INTERNAL_SERVER_ERROR, 'Request failed')
}

/**
 * Reject anything other than the given method (POST by default).
 * @returns {boolean} true when the method is allowed
 */
export function requireMethod(req, res, method = 'POST') {
  if (req.method === method) return true
  sendError(res, HttpStatus.METHOD_NOT_ALLOWED, 'Method not allowed', { allow: method })
  return false
}

/**
 * @param {import('http').ServerResponse & { status: Function, json: Function }} res
 * @param {unknown} body
 */
export function sendOk(res, body) {
  return res.status(HttpStatus.OK).json(body)
}
