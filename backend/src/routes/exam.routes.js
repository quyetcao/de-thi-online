
export default async function examRoutes(fastify) {
  // API lấy danh sách đề thi
  fastify.get('/api/exams', async (request, reply) => {
    const exams = await fastify.examService.getAllExams()

    return reply.send({
      success: true,
      data: exams,
    })
  })

   // API lấy chi tiết đề thi theo ID của bậc học ( levelID)
  fastify.get('/api/exams/level/:levelID', async (request, reply) => {
    const levelID = Number(request.params.levelID)

    // Bước 1: Kiểm tra ID
    if (!Number.isInteger(levelID) || levelID <= 0) {
      return reply.code(400).send({
        success: false,
        message: 'levelID Bậc Học không hợp lệ',
      })
    }

    // Bước 2: Gọi Service lấy đề thi
    const listexam = await fastify.examService.getListExamByLevelId(levelID)

    // Bước 3: Không tìm thấy đề thi
    if (!listexam) {
      return reply.code(404).send({
        success: false,
        message: 'Không tìm thấy DS đề thi theo bậc học',
      })
    }

    // Bước 4: Trả dữ liệu
    return reply.send({
      success: true,
      data: listexam,
    })
  })


  // API lấy chi tiết đề thi theo ID
  fastify.get('/api/exams/:id', async (request, reply) => {
    const id = Number(request.params.id)

    // Bước 1: Kiểm tra ID
    if (!Number.isInteger(id) || id <= 0) {
      return reply.code(400).send({
        success: false,
        message: 'ID đề thi không hợp lệ',
      })
    }

    // Bước 2: Gọi Service lấy đề thi
    const exam = await fastify.examService.getExamById(id)

    // Bước 3: Không tìm thấy đề thi
    if (!exam) {
      return reply.code(404).send({
        success: false,
        message: 'Không tìm thấy đề thi',
      })
    }

    // Bước 4: Trả dữ liệu
    return reply.send({
      success: true,
      data: exam,
    })
  })

  // Lấy danh sách câu hỏi và đáp án theo ID đề thi
fastify.get('/api/exams/:id/questions', async (request, reply) => {
  const examId = Number(request.params.id)
  console.log("backend ", examId)
  if (!Number.isInteger(examId) || examId <= 0) {
    return reply.code(400).send({
      success: false,
      message: 'ID đề thi không hợp lệ',
    })
  }

  const exam = await fastify.examService.getExamById(examId)

  if (!exam) {
    return reply.code(404).send({
      success: false,
      message:'Không tìm thấy đề thi ....',
    })
  }

  const questions =
    await fastify.examService.getQuestionsByExamId(examId)

  return {
    success: true,
    data: {
      exam,
      questions,
    },
  }
})

//////////////////////////////ADMIN/////////////////////////////////
// Admin: Lấy câu hỏi và đáp án đúng theo ID đề thi
fastify.get(
  '/api/admin/exams/:id/questions',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    const examId = Number(request.params.id);

    if (!Number.isInteger(examId) || examId <= 0) {
      return reply.code(400).send({
        success: false,
        message: 'ID đề thi không hợp lệ',
      });
    }

    const exam = await fastify.examService.getExamByIdForAdmin(examId);

    if (!exam) {
      return reply.code(404).send({
        success: false,
        message: 'Không tìm thấy đề thi',
      });
    }

    const questions =
      await fastify.examService
        .getQuestionsWithCorrectAnswersByExamId(examId);

    return {
      success: true,
      data: {
        exam,
        questions,
      },
    };
  }
);

// ADMIN: Cập nhật câu hỏi và đáp án
fastify.put(
  '/api/admin/questions/:id',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    const questionId = Number(request.params.id);

    const { question_text, answers } = request.body || {};

    // 1. Kiểm tra ID câu hỏi
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return reply.code(400).send({
        success: false,
        message: 'ID câu hỏi không hợp lệ',
      });
    }

    // 2. Kiểm tra nội dung câu hỏi
    if (
      typeof question_text !== 'string' ||
      !question_text.trim()
    ) {
      return reply.code(400).send({
        success: false,
        message: 'Nội dung câu hỏi không được để trống',
      });
    }

    // 3. Kiểm tra danh sách đáp án
    if (!Array.isArray(answers) || answers.length !== 4) {
      return reply.code(400).send({
        success: false,
        message: 'Mỗi câu hỏi phải có đúng 4 đáp án',
      });
    }

    // 4. Kiểm tra dữ liệu từng đáp án
    const answerIds = answers.map((answer) => Number(answer.id));

    const invalidAnswer = answers.some(
      (answer) =>
        !Number.isInteger(Number(answer.id)) ||
        Number(answer.id) <= 0 ||
        typeof answer.answer_text !== 'string' ||
        !answer.answer_text.trim() ||
        typeof answer.is_correct !== 'boolean'
    );

    if (
      invalidAnswer ||
      new Set(answerIds).size !== 4
    ) {
      return reply.code(400).send({
        success: false,
        message: 'Thông tin đáp án không hợp lệ',
      });
    }

    // 5. Phải có chính xác một đáp án đúng
    const correctAnswers = answers.filter(
      (answer) => answer.is_correct
    );

    if (correctAnswers.length !== 1) {
      return reply.code(400).send({
        success: false,
        message: 'Phải có chính xác một đáp án đúng',
      });
    }

    // 6. Gọi Service cập nhật
    const updatedQuestion =
      await fastify.examService.updateQuestionWithAnswers(
        questionId,
        question_text.trim(),
        answers.map((answer) => ({
          id: Number(answer.id),
          answer_text: answer.answer_text.trim(),
          is_correct: answer.is_correct,
        }))
      );

    if (!updatedQuestion) {
      return reply.code(404).send({
        success: false,
        message: 'Không tìm thấy câu hỏi',
      });
    }

    // 7. Trả kết quả
    return reply.send({
      success: true,
      message: 'Cập nhật câu hỏi thành công',
      data: updatedQuestion,
    });
  }
);

// ADMIN: Tạo đề thi mới
fastify.post(
  '/api/admin/exams',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    const {
      title,
      description,
      level_id,
      duration_minutes,
      passing_score,
      is_active,
      show_result,
      show_answers_after_submit,
    } = request.body || {}

    // Kiểm tra dữ liệu bắt buộc
    if (
      typeof title !== 'string' ||
      !title.trim() ||
      !Number.isInteger(Number(level_id)) ||
      Number(level_id) <= 0 ||
      !Number.isInteger(Number(duration_minutes)) ||
      Number(duration_minutes) <= 0 ||
      !Number.isFinite(Number(passing_score)) ||
      Number(passing_score) < 0 ||
      Number(passing_score) > 10
    ) {
      return reply.code(400).send({
        success: false,
        message: 'Thông tin đề thi không hợp lệ',
      })
    }

    // Kiểm tra kiểu dữ liệu các công tắc
    if (
      typeof is_active !== 'boolean' ||
      typeof show_result !== 'boolean' ||
      typeof show_answers_after_submit !== 'boolean'
    ) {
      return reply.code(400).send({
        success: false,
        message: 'Cấu hình đề thi không hợp lệ',
      })
    }

    // Không cho bật xem đáp án nếu không hiển thị kết quả
    if (!show_result && show_answers_after_submit) {
      return reply.code(400).send({
        success: false,
        message: 'Muốn xem đáp án thì phải bật hiển thị kết quả',
      })
    }

    // Đề mới tạo luôn chưa có câu hỏi
    if (is_active) {
      return reply.code(400).send({
        success: false,
        message: 'Đề thi chưa có câu hỏi nên chưa thể kích hoạt. Hãy lưu ở dạng bản nháp và thêm câu hỏi trước.',
      })
    }

    const exam = await fastify.examService.createExam({
      title: title.trim(),
      description: description?.trim() || '',
      level_id: Number(level_id),
      duration_minutes: Number(duration_minutes),
      passing_score: Number(passing_score),
      is_active,
      show_result,
      show_answers_after_submit,
    })

    return reply.code(201).send({
      success: true,
      message: 'Tạo đề thi thành công',
      data: exam,
    })
  }
)

fastify.get(
  "/api/admin/exams",
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles("admin"),
    ],
  },
  async (request, reply) => {
    const exams = await fastify.examService.getAllExams();

    return reply.send({
      success: true,
      data: exams,
    });
  }
);

// ADMIN: Lấy thông tin đề thi
fastify.get(
  "/api/admin/exams/:id",
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles("admin"),
    ],
  },
  async (request, reply) => {
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return reply.code(400).send({
        success: false,
        message: "ID đề thi không hợp lệ",
      });
    }

    const exam = await fastify.examService.getExamByIdForAdmin(id);

    if (!exam) {
      return reply.code(404).send({
        success: false,
        message: "Không tìm thấy đề thi",
      });
    }

    return reply.send({
      success: true,
      data: exam,
    });
  }
);

// ADMIN: Cập nhật đề thi
fastify.put(
  "/api/admin/exams/:id",
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles("admin"),
    ],
  },
  async (request, reply) => {
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return reply.code(400).send({
        success: false,
        message: "ID đề thi không hợp lệ",
      });
    }

    const {
      title,
      description,
      level_id,
      duration_minutes,
      passing_score,
      is_active,
      show_result,
      show_answers_after_submit,
    } = request.body || {};

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !Number.isInteger(Number(level_id)) ||
      Number(level_id) <= 0 ||
      !Number.isInteger(Number(duration_minutes)) ||
      Number(duration_minutes) <= 0 ||
      !Number.isFinite(Number(passing_score)) ||
      Number(passing_score) < 0 ||
      Number(passing_score) > 10
    ) {
      return reply.code(400).send({
        success: false,
        message: "Thông tin đề thi không hợp lệ",
      });
    }

    if (
      typeof is_active !== "boolean" ||
      typeof show_result !== "boolean" ||
      typeof show_answers_after_submit !== "boolean"
    ) {
      return reply.code(400).send({
        success: false,
        message: "Cấu hình đề thi không hợp lệ",
      });
    }

    if (!show_result && show_answers_after_submit) {
      return reply.code(400).send({
        success: false,
        message: "Muốn hiển thị đáp án thì phải bật hiển thị kết quả",
      });
    }

    // Không cho kích hoạt đề chưa có câu hỏi
    if (is_active) {
      const current = await fastify.examService.getExamByIdForAdmin(id);

      if (current && current.question_count === 0) {
        return reply.code(400).send({
          success: false,
          message: "Đề thi chưa có câu hỏi nên chưa thể kích hoạt. Hãy lưu ở dạng bản nháp và thêm câu hỏi trước.",
        });
      }
    }

    const exam = await fastify.examService.updateExam(id, {
      title: title.trim(),
      description:
        typeof description === "string" ? description.trim() : "",
      level_id: Number(level_id),
      duration_minutes: Number(duration_minutes),
      passing_score: Number(passing_score),
      is_active,
      show_result,
      show_answers_after_submit,
    });

    if (!exam) {
      return reply.code(404).send({
        success: false,
        message: "Không tìm thấy đề thi",
      });
    }

    return reply.send({
      success: true,
      message: "Cập nhật đề thi thành công",
      data: exam,
    });
  }
);

// ADMIN: Phân tích nội dung TEST
fastify.post(
  "/api/admin/exams/parse-test",
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles("admin"),
    ],
  },
  async (request, reply) => {
    const { text } = request.body || {};

    const result = fastify.examService.parseTestText(text);

    if (result.errors.length > 0) {
      return reply.code(422).send({
        success: false,
        message: "Nội dung TEST có lỗi",
        errors: result.errors,
        data: result.questions,
      });
    }

    return reply.send({
      success: true,
      message: "Phân tích TEST thành công",
      data: result.questions,
      total: result.total,
    });
  }
);

// ADMIN: Tạo đề thi từ nội dung TEST đã phân tích
fastify.post(
  "/api/admin/exams/create-from-test",
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles("admin"),
    ],
  },
  async (request, reply) => {
    const {
      title,
      description,
      level_id,
      duration_minutes,
      passing_score,
      is_active,
      show_result,
      show_answers_after_submit,
      questions,
    } = request.body || {};

    // Kiểm tra thông tin đề thi
    if (
      typeof title !== "string" ||
      !title.trim() ||
      !Number.isInteger(Number(level_id)) ||
      Number(level_id) <= 0 ||
      !Number.isInteger(Number(duration_minutes)) ||
      Number(duration_minutes) <= 0 ||
      !Number.isFinite(Number(passing_score)) ||
      Number(passing_score) < 0 ||
      Number(passing_score) > 10
    ) {
      return reply.code(400).send({
        success: false,
        message: "Thông tin đề thi không hợp lệ",
      });
    }

    if (
      typeof is_active !== "boolean" ||
      typeof show_result !== "boolean" ||
      typeof show_answers_after_submit !== "boolean"
    ) {
      return reply.code(400).send({
        success: false,
        message: "Cấu hình đề thi không hợp lệ",
      });
    }

    if (!show_result && show_answers_after_submit) {
      return reply.code(400).send({
        success: false,
        message: "Muốn xem đáp án thì phải bật hiển thị kết quả",
      });
    }

    // Kiểm tra danh sách câu hỏi
    if (!Array.isArray(questions) || questions.length === 0) {
      return reply.code(400).send({
        success: false,
        message: "Đề thi phải có ít nhất một câu hỏi",
      });
    }

    // Kiểm tra từng câu hỏi và đáp án
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];

      if (
        typeof question.question_text !== "string" ||
        !question.question_text.trim() ||
        !Array.isArray(question.answers) ||
        question.answers.length !== 4
      ) {
        return reply.code(400).send({
          success: false,
          message: `Câu ${i + 1} không hợp lệ`,
        });
      }

      const validAnswers = question.answers.every(
        (answer) =>
          typeof answer.answer_key === "string" &&
          ["A", "B", "C", "D"].includes(answer.answer_key) &&
          typeof answer.answer_text === "string" &&
          answer.answer_text.trim() &&
          typeof answer.is_correct === "boolean"
      );

      const correctCount = question.answers.filter(
        (answer) => answer.is_correct === true
      ).length;

      const answerKeys = question.answers.map(
        (answer) => answer.answer_key
      );

      if (
        !validAnswers ||
        correctCount !== 1 ||
        new Set(answerKeys).size !== 4 ||
        !["A", "B", "C", "D"].every((key) =>
          answerKeys.includes(key)
        )
      ) {
        return reply.code(400).send({
          success: false,
          message: `Đáp án của câu ${i + 1} không hợp lệ`,
        });
      }
    }

    // Gọi Service để lưu vào database
    const exam = await fastify.examService.createExamWithQuestions(
      {
        title: title.trim(),
        description:
          typeof description === "string" ? description.trim() : "",
        level_id: Number(level_id),
        duration_minutes: Number(duration_minutes),
        passing_score: Number(passing_score),
        is_active,
        show_result,
        show_answers_after_submit,
      },
      questions
    );

    return reply.code(201).send({
      success: true,
      message: "Tạo đề thi và câu hỏi thành công",
      data: exam,
    });
  }
);

// ADMIN: Thêm một hoặc nhiều câu hỏi vào đề thi đã tồn tại
fastify.post(
  '/api/admin/exams/:examId/questions',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    const examId = Number(request.params.examId);
    const { questions } = request.body || {};

    // 1. Kiểm tra ID đề thi
    if (!Number.isInteger(examId) || examId <= 0) {
      return reply.code(400).send({
        success: false,
        message: 'ID đề thi không hợp lệ',
      });
    }

    // 2. Kiểm tra danh sách câu hỏi
    if (!Array.isArray(questions) || questions.length === 0) {
      return reply.code(400).send({
        success: false,
        message: 'Vui lòng nhập ít nhất một câu hỏi',
      });
    }

    // 3. Kiểm tra từng câu hỏi và đáp án
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];

      if (
        typeof question.question_text !== 'string' ||
        !question.question_text.trim() ||
        !Array.isArray(question.answers) ||
        question.answers.length !== 4
      ) {
        return reply.code(400).send({
          success: false,
          message: `Câu ${i + 1} không hợp lệ`,
        });
      }

      const validAnswers = question.answers.every(
        (answer) =>
          typeof answer.answer_key === 'string' &&
          ['A', 'B', 'C', 'D'].includes(answer.answer_key) &&
          typeof answer.answer_text === 'string' &&
          answer.answer_text.trim() !== '' &&
          typeof answer.is_correct === 'boolean'
      );

      const answerKeys = question.answers.map(
        (answer) => answer.answer_key
      );

      const correctCount = question.answers.filter(
        (answer) => answer.is_correct === true
      ).length;

      if (
        !validAnswers ||
        new Set(answerKeys).size !== 4 ||
        !['A', 'B', 'C', 'D'].every(
          (key) => answerKeys.includes(key)
        ) ||
        correctCount !== 1
      ) {
        return reply.code(400).send({
          success: false,
          message: `Đáp án của câu ${i + 1} không hợp lệ`,
        });
      }
    }

    // 4. Gọi Service lưu câu hỏi vào đề thi hiện tại
    const result = await fastify.examService.addQuestionsToExam(
      examId,
      questions
    );

    // 5. Kiểm tra đề thi có tồn tại không
    if (!result) {
      return reply.code(404).send({
        success: false,
        message: 'Không tìm thấy đề thi',
      });
    }

    // 6. Trả kết quả
    return reply.code(201).send({
      success: true,
      message: `Đã thêm thành công ${result.total_questions} câu hỏi`,
      data: result,
    });
  }
);
// ADMIN: Xóa câu hỏi và các đáp án
fastify.delete(
  '/api/admin/questions/:id',
  {
    preHandler: [
      fastify.authenticate,
      fastify.authorizeRoles('admin'),
    ],
  },
  async (request, reply) => {
    try {
      const questionId = Number(request.params.id);

      // 1. Kiểm tra ID
      if (!Number.isInteger(questionId) || questionId <= 0) {
        return reply.code(400).send({
          success: false,
          message: 'ID câu hỏi không hợp lệ',
        });
      }

      // 2. Gọi Service xóa câu hỏi
      const result =
        await fastify.examService.deleteQuestionByIdService(questionId);

      // 3. Kiểm tra câu hỏi có tồn tại không
      if (!result) {
        return reply.code(404).send({
          success: false,
          message: 'Không tìm thấy câu hỏi',
        });
      }

      // 4. Trả kết quả
      return reply.send({
        success: true,
        message: 'Xóa câu hỏi và đáp án thành công',
        data: result,
      });

    } catch (error) {
      request.log.error(error);

      return reply.code(500).send({
        success: false,
        message: 'Không thể xóa câu hỏi',
      });
    }
  }
);

}
