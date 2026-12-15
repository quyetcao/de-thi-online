// ESM
import Fastify from 'fastify'
import cors from '@fastify/cors'
import AutoLoad from '@fastify/autoload'
import { join } from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

dotenv.config()

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const fastify = Fastify({ logger: true })

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  process.env.FRONTEND_URL,
].filter(Boolean)

// 1. Đăng ký CORS
await fastify.register(cors, {
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
})

// 2. Nạp Plugins (bao gồm socket.js)
fastify.register(AutoLoad, {
  dir: join(__dirname, 'plugins'),
})

// 3. Nạp Routes
fastify.register(AutoLoad, {
  dir: join(__dirname, 'routes'),
})

// 4. Khởi động Server
const start = async () => {
  try {
    const port = Number(process.env.PORT) || 3000

    await fastify.listen({
      port,
      host: '0.0.0.0',
    })

    console.log(fastify.printRoutes())

  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()