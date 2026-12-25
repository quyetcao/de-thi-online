
export default async function LevelsRoutes(fastify) {
  // API 1: Lấy tất cả bậc học
  fastify.get('/api/levels', async (request, reply) => {
    const levels = await fastify.levelService.getAllLevels()

    return reply.send({
      success: true,
      data: levels,
    })
  })

  // API 2: Lấy danh sách bậc học theo ID ngành
  fastify.get('/api/levels/sector/:sectorId', async (request, reply) => {
    const sectorId = Number(request.params.sectorId)

    // Bước 1: Kiểm tra ID ngành
    if (!Number.isInteger(sectorId) || sectorId <= 0) {
      return reply.code(400).send({
        success: false,
        message: 'ID ngành học không hợp lệ',
      })
    }

    // Bước 2: Lấy danh sách bậc học thuộc ngành
    const levels =
      await fastify.levelService.getLevelsBySectorId(sectorId)

    // Bước 3: Trả về danh sách
    return reply.send({
      success: true,
      data: levels,
    })
  })

  // ADMIN: Thêm, sửa, xóa bậc học
  const adminOnly = {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  }

  const handle = (action, message, code = 200) => async (request, reply) => {
    try {
      if (request.params.id !== undefined) {
        const id = Number(request.params.id)

        if (!Number.isInteger(id) || id <= 0) {
          return reply.code(400).send({
            success: false,
            message: 'ID bậc học không hợp lệ',
          })
        }
      }

      const data = await action(request)

      return reply.code(code).send({ success: true, message, data })
    } catch (error) {
      request.log.error(error)

      return reply.code(error.statusCode || 500).send({
        success: false,
        message: error.statusCode ? error.message : 'Đã xảy ra lỗi máy chủ',
      })
    }
  }

  fastify.post(
    '/api/levels',
    adminOnly,
    handle(
      (request) => fastify.levelService.createLevel(request.body),
      'Thêm bậc học thành công',
      201
    )
  )

  fastify.put(
    '/api/levels/:id',
    adminOnly,
    handle(
      (request) =>
        fastify.levelService.updateLevel(
          Number(request.params.id),
          request.body
        ),
      'Cập nhật bậc học thành công'
    )
  )

  fastify.delete(
    '/api/levels/:id',
    adminOnly,
    handle(
      (request) =>
        fastify.levelService.deleteLevel(Number(request.params.id)),
      'Xóa bậc học thành công'
    )
  )
}
