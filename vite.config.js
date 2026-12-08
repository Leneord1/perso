import { Buffer } from 'node:buffer'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import {
  applyApiHeaders,
  CHAT_BODY_LIMIT,
  exceedsBodyLimit,
  HttpStatus,
  requireJsonContentType,
  requireMethod,
  RESUME_BODY_LIMIT,
  sendError,
} from './api/lib/httpErrors.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const nextNavigationShim = path.resolve(__dirname, 'src/shims/next-navigation.js')

/** Add Vercel-style res.status / res.json / res.send for local middleware. */
function withVercelHelpers(res) {
  if (typeof res.status === 'function' && typeof res.json === 'function') return res

  res.status = function status(code) {
    res.statusCode = code
    return res
  }
  res.json = function json(obj) {
    if (!res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
    }
    res.end(JSON.stringify(obj))
    return res
  }
  res.send = function send(body) {
    let contentType = res.getHeader('Content-Type')
    if (typeof body === 'object' && body !== null && !Buffer.isBuffer(body)) {
      if (!contentType) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
      }
      res.end(JSON.stringify(body))
    } else {
      res.end(body)
    }
    return res
  }
  return res
}

/** Mount /api/chat and /api/resume during Vite server / preview. */
function vercelApiPlugin() {
  const routes = {
    '/api/chat': './api/chat.js',
    '/api/resume': './api/resume.js',
  }

  async function mount(middlewares) {
    middlewares.use(async (req, res, next) => {
      const url = req.url?.split('?')[0]
      if (!Object.hasOwn(routes, url)) {
        next()
        return
      }
      withVercelHelpers(res)
      applyApiHeaders(res)
      if (!requireMethod(req, res)) return
      const limit = url === '/api/chat' ? CHAT_BODY_LIMIT : RESUME_BODY_LIMIT
      try {
        if (exceedsBodyLimit(req, limit)) {
          res.setHeader('Connection', 'close')
          return sendError(res, HttpStatus.PAYLOAD_TOO_LARGE, 'Request body is too large')
        }
        if (!requireJsonContentType(req, res)) return
        const chunks = []
        let size = 0
        for await (const chunk of req.iterator({ destroyOnReturn: false })) {
          size += chunk.length
          if (size > limit) {
            res.setHeader('Connection', 'close')
            return sendError(res, HttpStatus.PAYLOAD_TOO_LARGE, 'Request body is too large')
          }
          chunks.push(chunk)
        }
        req.body = Buffer.concat(chunks).toString('utf8')
        const { default: handler } = await import(routes[url])
        await handler(req, res)
      } catch {
        if (res.headersSent) return
        return sendError(res, HttpStatus.INTERNAL_SERVER_ERROR, 'Request failed')
      }
    })
  }

  return {
    name: 'vercel-api',
    // Before Vite internals so /api/* is not treated as SPA
    configureServer(server) {
      mount(server.middlewares)
    },
    configurePreviewServer(server) {
      mount(server.middlewares)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (env.GROQ_API_KEY) process.env.GROQ_API_KEY = env.GROQ_API_KEY
  if (env.GROQ_MODEL) process.env.GROQ_MODEL = env.GROQ_MODEL

  return {
    plugins: [react(), vercelApiPlugin()],
    resolve: {
      alias: {
        // @vercel/speed-insights/next expects Next; Vite's optional-peer stub lacks these exports.
        'next/navigation.js': nextNavigationShim,
        'next/navigation': nextNavigationShim,
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/tests/setupTests.js',
      globals: false,
      css: true,
      exclude: ['**/node_modules/**', '**/dist/**', '**/chatbot/**'],
    },
  }
})
