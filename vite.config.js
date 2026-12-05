import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import dotenv from 'dotenv'
import fs from 'node:fs'
import path from 'node:path'

dotenv.config()

// Route /api/sendMail (formulaire de contact), servie par `vite` (dev) et `vite preview`.
function mailApi(req, res, next) {
  if (req.url !== '/api/sendMail' || req.method !== 'POST') return next()
  ;(async () => {
    try {
      let body = ''
      for await (const chunk of req) body += chunk
      const { name, email, message } = JSON.parse(body || '{}')
      res.setHeader('Content-Type', 'application/json')
      if (!name || !email || !message) {
        res.statusCode = 400
        return res.end(JSON.stringify({ error: 'Tous les champs sont requis.' }))
      }
      const { sendEmail } = await import('./src/services/emailService.js')
      const result = await sendEmail(name, email, message)
      res.statusCode = result.success ? 200 : 500
      res.end(JSON.stringify(result.success ? { success: true } : { error: 'Le message n’est pas parti.' }))
    } catch (error) {
      console.error('Erreur /api/sendMail :', error)
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: 'Le message n’est pas parti.' }))
    }
  })()
}

// Route /api/availability (section « Quand suis-je disponible ? ») : plages occupées lues
// dans le calendrier Nextcloud en CalDAV. Sans configuration CalDAV, répond 503.
function availabilityApi(req, res, next) {
  if (req.url.split('?')[0] !== '/api/availability' || req.method !== 'GET') return next()
  ;(async () => {
    res.setHeader('Content-Type', 'application/json')
    try {
      const { availabilityConfigured, getAvailability } = await import('./src/services/availability.js')
      if (!availabilityConfigured()) {
        res.statusCode = 503
        return res.end(JSON.stringify({ error: 'Calendrier non configuré.' }))
      }
      const data = await getAvailability()
      res.setHeader('Cache-Control', 'public, max-age=300')
      res.end(JSON.stringify(data))
    } catch (error) {
      console.error('Erreur /api/availability :', error.message)
      res.statusCode = 502
      res.end(JSON.stringify({ error: 'Calendrier injoignable.' }))
    }
  })()
}

// `vite preview` : sert la page pré-rendue de chaque route (dist/parcours/rttb/index.html…)
// au lieu de l'accueil, et 404.html (statut 404) pour une adresse inconnue.
function prerendered(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  const url = decodeURIComponent(req.url.split('?')[0])
  if (url.startsWith('/api/') || path.extname(url)) return next()
  const file = path.join('dist', url, 'index.html')
  if (!path.resolve(file).startsWith(path.resolve('dist'))) return next()
  if (fs.existsSync(file)) {
    req.url = path.posix.join(url, 'index.html')
    return next()
  }
  res.statusCode = 404
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(fs.readFileSync(path.join('dist', '404.html')))
}

export default defineConfig({
  server: {
    port: 4545,
    host: true,
    allowedHosts: ['damioski.de', 'portfolio.damioski.de'],
  },
  preview: {
    port: 4545,
    host: true,
    allowedHosts: ['damioski.de', 'portfolio.damioski.de'],
  },
  plugins: [
    react(),
    {
      name: 'api-middleware',
      configureServer(server) { server.middlewares.use(mailApi); server.middlewares.use(availabilityApi) },
      configurePreviewServer(server) { server.middlewares.use(mailApi); server.middlewares.use(availabilityApi); server.middlewares.use(prerendered) },
    },
  ],
})
