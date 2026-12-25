
export default async function examAttemptRoutes(fastify) {

  // API bắt đầu bài thi
  fastify.post(
    '/api/exam-attempts/start',
    {
      preHandler: fastify.authenticate,
    },
    async (request, reply) => {
      try {
        const { examId } = request.body || {};

        if (!Number.isInteger(Number(examId)) || Number(examId) <= 0) {
          return reply.code(400).send({
            success: false,
            message: 'ID đề thi không hợp lệ',
          });
        }

        // Lấy ID người dùng từ JWT
        const userId = Number(request.user.id);

        const result = await fastify.examAttemptService.startAttempt({
          userId,
          examId: Number(examId),
        });

        return reply.code(201).send({
          success: true,
          message: 'Bắt đầu bài thi thành công',
          data: result,
        });

      } catch (error) {
        fastify.log.error(error);

        return reply.code(error.statusCode || 500).send({
          success: false,
          message: error.statusCode
            ? error.message
            : 'Đã xảy ra lỗi máy chủ',
        });
      }
    }
  );


  // API lấy thông tin lượt thi
  fastify.get(
    '/api/exam-attempts/:attemptId',
    {
      preHandler: fastify.authenticate,
    },
    async (request, reply) => {
      try {
        const attemptId = Number(request.params.attemptId);

        if (!Number.isInteger(attemptId) || attemptId <= 0) {
          return reply.code(400).send({
            success: false,
            message: 'ID lượt thi không hợp lệ',
          });
        }

        // Lấy ID người dùng từ JWT
        const userId = Number(request.user.id);

        const result = await fastify.examAttemptService.getAttemptById({
          attemptId,
          userId,
        });

        return reply.send({
          success: true,
          message: 'Lấy thông tin lượt thi thành công',
          data: result,
        });

      } catch (error) {
        fastify.log.error(error);

        return reply.code(error.statusCode || 500).send({
          success: false,
          message: error.statusCode
            ? error.message
            : 'Đã xảy ra lỗi máy chủ',
        });
      }
    }
  );


   // API nộp bài thi
  fastify.post(
    '/api/exam-attempts/:attemptId/submit',
    {
      preHandler: fastify.authenticate,
    },
    async (request, reply) => {
      try {
        const attemptId = Number(request.params.attemptId);

        if (!Number.isInteger(attemptId) || attemptId <= 0) {
          return reply.code(400).send({
            success: false,
            message: 'ID lượt thi không hợp lệ',
          });
        }

        const { answers } = request.body || {};

        const userId = Number(request.user.id);

        // BƯỚC 1: Nộp bài và chấm điểm
        const result =
          await fastify.examAttemptService.submitAttempt({
            attemptId,
            userId,
            answers,
          });

        // BƯỚC 2: Kiểm tra bài thi hết hạn
        if (result.status === 'expired') {
          return reply.code(409).send({
            success: false,
            message: 'Đã hết thời gian làm bài',
            data: result,
          });
        }

        // BƯỚC 3: Phát sự kiện realtime cho Admin
        if (result.status === 'submitted' && fastify.io) {
          try {
            // Lấy dữ liệu đầy đủ giống danh sách quản lý điểm
            const examAttempts =
              await fastify.examAttemptService
                .getAllExamAttemptByExamIDService(
                  result.attempt.exam_id
                );

            // Tìm đúng bài thi vừa nộp
            const submittedAttempt = examAttempts.find(
              (item) =>
                Number(item.id) === Number(result.attempt.id)
            );

            if (submittedAttempt) {
              fastify.io.to('admin-room').emit(
                'exam-submitted',
                {
                  attempt: submittedAttempt,
                }
              );

              fastify.log.info(
                `Realtime: Bài thi ${attemptId} đã được gửi đến Admin`
              );
            }
          } catch (socketError) {
            // Không để lỗi realtime làm hỏng API nộp bài
            fastify.log.error(
              socketError,
              'Lỗi phát sự kiện realtime'
            );
          }
        }

        // BƯỚC 4: Trả kết quả về người dùng
        return reply.code(200).send({
          success: true,
          message: 'Nộp bài thành công',
          data: result,
        });

      } catch (error) {
        fastify.log.error(error);

        return reply.code(error.statusCode || 500).send({
          success: false,
          message: error.statusCode
            ? error.message
            : 'Đã xảy ra lỗi máy chủ',
        });
      }
    }
  );
  //Api lấy thông tin user đã làm bài thi để thống kê theo ID
  
fastify.get(
  '/api/exam-attempts/my-history',
  {
    preHandler: fastify.authenticate,
  },
  async (request, reply) => {
    try {
      // Lấy ID người dùng từ JWT
      const userId = Number(request.user.id);

      if (!Number.isInteger(userId) || userId <= 0) {
        return reply.code(401).send({
          success: false,
          message: 'Thông tin người dùng không hợp lệ',
        });
      }

      // Gọi Service lấy lịch sử thi
      const result =
        await fastify.examAttemptService.getExamAttemptByUserIdService(userId);

      return reply.send({
        success: true,
        message: 'Lấy lịch sử thi thành công',
        data: result,
      });

    } catch (error) {
      fastify.log.error(error);

      return reply.code(error.statusCode || 500).send({
        success: false,
        message: error.statusCode
          ? error.message
          : 'Đã xảy ra lỗi máy chủ',
      });
    }
  }
);

 ///Api lấy thông tin user đã làm bài thi để thống kê theo ID
  
fastify.get(
  '/api/exam-attempts/:examid/management',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    try {
      // Lấy ID người dùng từ JWT
      const userId = Number(request.user.id);

      if (!Number.isInteger(userId) || userId <= 0) {
        return reply.code(401).send({
          success: false,
          message: 'Thông tin người dùng không hợp lệ',
        });
      }
       const examid = Number(request.params.examid);

      // Gọi Service lấy lịch sử thi
      const result =
        await fastify.examAttemptService.getAllExamAttemptByExamIDService(examid);

      return reply.send({
        success: true,
        message: 'Lấy danh sách bài làm của đề thi thành công',
        data: result,
      });

    } catch (error) {
      fastify.log.error(error);

      return reply.code(error.statusCode || 500).send({
        success: false,
        message: error.statusCode
          ? error.message
          : 'Đã xảy ra lỗi máy chủ',
      });
    }
  }
);


// ADMIN: Xem chi tiết một bài làm
fastify.get(
  '/api/admin/exam-attempts/:attemptId',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    const attemptId = Number(request.params.attemptId);

    if (!Number.isInteger(attemptId) || attemptId <= 0) {
      return reply.code(400).send({
        success: false,
        message: 'ID lượt thi không hợp lệ',
      });
    }

    const result =
      await fastify.examAttemptService.getAttemptDetailForAdmin(attemptId);

    if (!result) {
      return reply.code(404).send({
        success: false,
        message: 'Không tìm thấy lượt thi',
      });
    }

    return reply.send({ success: true, data: result });
  }
);

// ADMIN: Số liệu tổng quan cho Dashboard
fastify.get(
  '/api/admin/stats',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    const result = await fastify.examAttemptService.getAdminStats();

    return reply.send({ success: true, data: result });
  }
);
}
