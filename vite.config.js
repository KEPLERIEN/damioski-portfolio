import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import dotenv from 'dotenv'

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
      configureServer(server) { server.middlewares.use(mailApi) },
      configurePreviewServer(server) { server.middlewares.use(mailApi) },
    },
  ],
})
