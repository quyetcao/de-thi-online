export default async function examService(fastify) {
  const getAllExams = async () => {
    const exams = await fastify.examRepository.getAllExams()

    return exams
  }
/// Lấy đề thi theo ID 
  const getExamById = async (id) => {
  const exam = await fastify.examRepository.getExamById(id)
  return exam
}
/// Lấy danh sách đề thi theo LevelID
  const getListExamByLevelId = async (levelID) => {
    const listexam = await fastify.examRepository.getListExamByLevelId(levelID)
    return listexam
  }

////
const getQuestionsByExamId = async (examId) => {
  const questions =
    await fastify.examRepository.getQuestionsByExamId(examId)

  return questions
}



/// Lấy đề thi theo ID  giành cho admin
  const getExamByIdForAdmin = async (id) => {
  const exam = await fastify.examRepository.getExamByIdforAdmin1(id)
  return exam
}
////
const getQuestionsWithCorrectAnswersByExamId = async (examId) => {
  const questions= 
  await fastify.examRepository.getQuestionsWithCorrectAnswersByExamId(examId)
  return questions
}
////
const updateQuestionWithAnswers = async (
  questionId,
  questionText,
  answers
) => {
  return await fastify.examRepository.updateQuestionWithAnswers(
    questionId,
    questionText,
    answers
  )
}

const createExam = async (examData) => {
  return await fastify.examRepository.createExam(examData)
}

// Thêm câu hỏi vào đề thi đã tồn tại
const addQuestionsToExam = async (examId, questions) => {
  return await fastify.examRepository.addQuestionsToExam(
    examId,
    questions
  );
};
// Lấy thông tin đề thi dành cho Admin
const getExamByIdForAdminService = async (id) => {
  return await fastify.examRepository.getExamByIdForAdmin(id);
};

// Cập nhật đề thi
const updateExam = async (id, examData) => {
  return await fastify.examRepository.updateExam(id, examData);
};

////
// Phân tích nội dung TEST thành câu hỏi và đáp án
const parseTestText = (text) => {
  if (typeof text !== "string" || !text.trim()) {
    return {
      questions: [],
      errors: ["Nội dung TEST không được để trống"],
    };
  }

  // Chuẩn hóa xuống dòng
  const normalizedText = text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();

  // Tách từng câu dựa vào dòng bắt đầu bằng Câu 1:, Câu 2:...
  const blocks = normalizedText
    .split(/(?=^\s*Câu\s*\d+\s*[:.])/gim)
    .filter((block) => block.trim());

  const questions = [];
  const errors = [];

  blocks.forEach((block, index) => {
    const lines = block
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const questionMatch = lines[0]?.match(
      /^Câu\s*(\d+)\s*[:.]\s*(.+)$/i
    );

    if (!questionMatch) {
      errors.push(`Khối ${index + 1}: Không nhận diện được nội dung câu hỏi`);
      return;
    }

    const questionNumber = Number(questionMatch[1]);
    const questionText = questionMatch[2].trim();

    const answerMap = {};
    let correctAnswer = null;

    for (const line of lines.slice(1)) {
      // Nhận diện đáp án A. ..., A) ...
      const answerMatch = line.match(/^([A-D])\s*[.)]\s*(.+)$/i);

      if (answerMatch) {
        const key = answerMatch[1].toUpperCase();

        if (answerMap[key]) {
          errors.push(`Câu ${questionNumber}: Bị trùng đáp án ${key}`);
          continue;
        }

        answerMap[key] = answerMatch[2].trim();
        continue;
      }

      // Nhận diện đáp án đúng
      const correctMatch = line.match(
        /^(?:Đáp án(?: đúng)?|ĐA)\s*[:.]\s*([A-D])\b/i
      );

      if (correctMatch) {
        correctAnswer = correctMatch[1].toUpperCase();
      }
    }

    const keys = ["A", "B", "C", "D"];

    if (!questionText) {
      errors.push(`Câu ${questionNumber}: Nội dung câu hỏi bị trống`);
    }

    const missingAnswers = keys.filter((key) => !answerMap[key]);

    if (missingAnswers.length > 0) {
      errors.push(
        `Câu ${questionNumber}: Thiếu đáp án ${missingAnswers.join(", ")}`
      );
    }

    if (!correctAnswer) {
      errors.push(`Câu ${questionNumber}: Chưa có đáp án đúng`);
    } else if (!answerMap[correctAnswer]) {
      errors.push(
        `Câu ${questionNumber}: Đáp án đúng ${correctAnswer} không tồn tại`
      );
    }

    if (
      questionText &&
      missingAnswers.length === 0 &&
      correctAnswer &&
      answerMap[correctAnswer]
    ) {
      questions.push({
        question_text: questionText,
        sort_order: questionNumber,
        answers: keys.map((key, answerIndex) => ({
          answer_key: key,
          answer_text: answerMap[key],
          is_correct: key === correctAnswer,
          sort_order: answerIndex + 1,
        })),
      });
    }
  });

  if (blocks.length === 0) {
    errors.push("Không tìm thấy câu hỏi nào. Hãy kiểm tra định dạng TEST.");
  }

  return {
    questions,
    errors,
    total: questions.length,
  };
};

// Tạo đề thi cùng toàn bộ câu hỏi và đáp án
const createExamWithQuestions = async (examData, questions) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Đề thi phải có ít nhất một câu hỏi");
  }

  return await fastify.examRepository.createExamWithQuestions(
    examData,
    questions
  );
};

// xóa câu hỏi và đáp án của 1 câu trong đề thi 

const deleteQuestionByIdService =  async (questionId) =>{
  const deletedQuestion = await fastify.examRepository.deleteQuestionById(questionId);

  if (!deletedQuestion) {
    throw new Error('Không tìm thấy câu hỏi cần xóa');
  }

  return deletedQuestion;
}

  return {
    getAllExams,
    getExamById,
    getQuestionsByExamId,
    getListExamByLevelId,
    getQuestionsWithCorrectAnswersByExamId,
    updateQuestionWithAnswers,
    createExam,
    getExamByIdForAdmin,
    updateExam,
    parseTestText,
    createExamWithQuestions,
    addQuestionsToExam,
    getExamByIdForAdminService,
    deleteQuestionByIdService,
    
  }
}