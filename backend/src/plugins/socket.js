
import fp from 'fastify-plugin'
import { Server } from 'socket.io'

async function socketPlugin(fastify) {
  const io = new Server(fastify.server, {
    cors: {
      origin: [
        'http://localhost:5173',
        'http://localhost:5174',
        process.env.FRONTEND_URL,
      ].filter(Boolean),
      methods: ['GET', 'POST'],
    },
  })

  // Xác thực JWT khi Admin kết nối Socket
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token

      if (!token) {
        return next(new Error('Chưa đăng nhập'))
      }

      const user = fastify.jwt.verify(token)

      if (user.role !== 'admin') {
        return next(new Error('Bạn không có quyền truy cập'))
      }

      socket.user = user
      next()
    } catch (error) {
      next(new Error('Token không hợp lệ hoặc đã hết hạn'))
    }
  })

  io.on('connection', (socket) => {
    socket.join('admin-room')

    fastify.log.info(`Admin kết nối Socket: ${socket.id}`)

    socket.on('disconnect', () => {
      fastify.log.info(`Admin ngắt kết nối Socket: ${socket.id}`)
    })
  })

  // Cho phép các route sử dụng fastify.io
  fastify.decorate('io', io)

  fastify.addHook('onClose', async () => {
    io.close()
  })
}

export default fp(socketPlugin, {
  name: 'socket-plugin',
  dependencies: ['jwt'],
})
