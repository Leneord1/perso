/**
 * Text extractors for resume and JD files (PDF, DOCX, TXT/MD).
 */

import path from 'node:path'
import { HttpError, HttpStatus } from '../httpErrors.js'

export const MAX_TEXT_CHARS = 200_000

/**
 * @typedef {{ text: string, format: string, warnings: string[] }} ExtractedDoc
 */

/**
 * Extract text from a Buffer given a filename (extension drives format).
 * @param {Buffer} buffer
 * @param {string} filename
 * @returns {Promise<ExtractedDoc>}
 */
export async function extractFromBuffer(buffer, filename) {
  const suffix = path.extname(filename || '').toLowerCase()
  let document
  if (suffix === '.txt' || suffix === '.md' || suffix === '') {
    document = extractTextBuffer(buffer, suffix === '.md' ? 'md' : 'txt')
  } else if (suffix === '.pdf') {
    document = await extractPdf(buffer)
  } else if (suffix === '.docx') {
    document = await extractDocx(buffer)
  } else {
    throw new HttpError(
      HttpStatus.BAD_REQUEST,
      `Unsupported format '${suffix}'. Use .pdf, .docx, .txt, or .md`,
    )
  }
  if (document.text.length > MAX_TEXT_CHARS) {
    throw new HttpError(
      HttpStatus.BAD_REQUEST,
      `Extracted text exceeds ${MAX_TEXT_CHARS} characters`,
    )
  }
  return document
}

/**
 * Wrap already-available plain text as an ExtractedDoc.
 * @param {string} text
 * @param {string} [format='txt']
 * @returns {ExtractedDoc}
 */
export function extractFromText(text, format = 'txt') {
  const warnings = []
  const value = typeof text === 'string' ? text : ''
  if (!value.trim()) {
    warnings.push('File contains little or no extractable text')
  }
  return { text: value, format, warnings }
}

/** Decode buffer with common encodings. */
function extractTextBuffer(buffer, format) {
  const warnings = []
  let text = ''
  for (const encoding of ['utf8', 'utf-8', 'latin1']) {
    try {
      text = buffer.toString(encoding === 'utf-8' ? 'utf8' : encoding)
      if (encoding === 'latin1' || !text.includes('\uFFFD')) break
    } catch {
      continue
    }
  }
  if (!text.trim()) {
    warnings.push('File contains little or no extractable text')
  }
  return { text, format, warnings }
}

/** Extract PDF text via pdf-parse v2. */
async function extractPdf(buffer) {
  const warnings = []
  let text
  let parser
  try {
    const { PDFParse } = await import('pdf-parse')
    parser = new PDFParse({ data: buffer, isEvalSupported: false })
    const result = await parser.getText()
    text = (result?.text || '').trim()
  } catch {
    warnings.push('PDF parse failed')
    return { text: '', format: 'pdf', warnings }
  } finally {
    if (parser) {
      try {
        await parser.destroy()
      } catch {
        /* ignore */
      }
    }
  }
  if (!text) {
    warnings.push('PDF has little or no extractable text (may be image-only)')
  }
  return { text, format: 'pdf', warnings }
}

/** Extract DOCX paragraphs via mammoth. */
async function extractDocx(buffer) {
  const warnings = []
  try {
    const mammoth = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer }, { externalFileAccess: false })
    const text = (result?.value || '').trim()
    if (result?.messages?.length) {
      warnings.push('DOCX parser encountered unsupported content')
    }
    if (!text) {
      warnings.push('DOCX contains little or no extractable text')
    }
    return { text, format: 'docx', warnings }
  } catch {
    warnings.push('DOCX parse failed')
    return { text: '', format: 'docx', warnings }
  }
}
