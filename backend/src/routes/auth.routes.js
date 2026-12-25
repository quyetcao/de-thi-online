
export default async function authRoutes(fastify) {

  // =================================
  // API ĐĂNG KÝ
  // POST /api/auth/register
  // =================================
  fastify.post('/register', async (request, reply) => {
    try {
      const user = await fastify.authService.register(request.body)

      return reply.code(201).send({
        success: true,
        message: 'Đăng ký tài khoản thành công',
        data: user,
      })
    } catch (error) {
      fastify.log.error(error)

      return reply.code(error.statusCode || 500).send({
        success: false,
        message: error.statusCode
          ? error.message
          : 'Đã xảy ra lỗi máy chủ',
      })
    }
  })


  // =================================
  // API ĐĂNG NHẬP
  // POST /api/auth/login
  // =================================
  fastify.post('/login', async (request, reply) => {
    try {
      const result = await fastify.authService.login(request.body)

      return reply.code(200).send({
        success: true,
        message: 'Đăng nhập thành công',
        data: result,
      })
    } catch (error) {
      fastify.log.error(error)

      return reply.code(error.statusCode || 500).send({
        success: false,
        message: error.statusCode
          ? error.message
          : 'Đã xảy ra lỗi máy chủ',
      })
    }
  })


  // =================================
  // API KIỂM TRA ĐĂNG NHẬP
  // GET /api/auth/me
  // =================================
  fastify.get(
    '/me',
    {
      preHandler: fastify.authenticate,
    },
    async (request, reply) => {
      return {
        success: true,
        message: 'Xác thực thành công',
        user: request.user,
      }
    }
  )


  // =================================
  // API KIỂM TRA QUYỀN ADMIN
  // GET /api/auth/admin-test
  // =================================
  fastify.get(
    '/admin-test',
    {
      preHandler: [
        fastify.authenticate,
        fastify.authorizeRoles('admin'),
      ],
    },
    async (request, reply) => {
      return {
        success: true,
        message: 'Chào mừng Admin!',
        user: request.user,
      }
    }
  )
  // =================================
  // API Lấy danh sách User
  // =================================

  // Chỉ Admin: danh sách này có họ tên và email
  fastify.get(
    '/api/listuser',
    {
      preHandler: [
        fastify.authenticate,
        fastify.authorizeRoles('admin'),
      ],
    },
    async (request, reply) => {
    const users = await fastify.authService.getAllUser()
    return reply.send({
      success: true,
      data: users,
    })
  })
 // =================================
  // API xóa User
  // =================================

  fastify.delete(
  "/api/users/:id/delete",
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    try {
      const { id } = request.params;

      const user = await fastify.authService.deleteUser(id);

      return reply.send({
        success: true,
        message: "Xóa người dùng thành công",
        data: user,
      });
    } catch (error) {
      return reply.code(404).send({
        success: false,
        message: error.message,
      });
    }
  }
);

  // =================================
  // Update User
  // =================================

fastify.put(
  "/api/users/:id/update",
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    try {
      const { id } = request.params;

      // Kiểm tra ID
      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        return reply.code(400).send({
          success: false,
          message: "ID người dùng không hợp lệ",
        });
      }

      // Lấy dữ liệu từ Frontend
      const {
        username,
        email,
        full_name,
        password,
        status,
      } = request.body || {};

      // Gọi Service
      const user = await fastify.authService.updateUser(id, {
        username,
        email,
        full_name,
        password,
        status,
      });

      return reply.send({
        success: true,
        message: "Cập nhật người dùng thành công",
        data: user,
      });

    } catch (error) {
      fastify.log.error(error);

      return reply.code(error.statusCode || 500).send({
        success: false,
        message: error.message || "Cập nhật người dùng thất bại",
      });
    }
  }
);


}

