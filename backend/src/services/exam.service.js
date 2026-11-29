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
// Lấy thông tin đề thi dành cho Admin
const getExamByIdForAdmin = async (id) => {
  return await fastify.examRepository.getExamByIdForAdmin(id);
};

// Cập nhật đề thi
const updateExam = async (id, examData) => {
  return await fastify.examRepository.updateExam(id, examData);
};
  return {
    getAllExams,
    getExamById,
    getQuestionsByExamId,
    getListExamByLevelId,
    getQuestionsWithCorrectAnswersByExamId,
    updateQuestionWithAnswers,
    createExam,
    getExamByIdForAdmin,
    updateExam
    
  }
}