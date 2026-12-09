export default async function examRepository(fastify) {
  const getAllExams = async () => {
    const result = await fastify.db.query(`
     SELECT
  e.id,
  e.title,
  e.description,
  e.duration_minutes,
  e.passing_score,
  e.show_result,
  e.show_answers_after_submit,
  e.is_active,
  e.sort_order,
  l.id AS level_id,
  l.name AS level_name,
  s.id AS sector_id,
  s.name AS sector_name
FROM exams e
JOIN levels l ON l.id = e.level_id
JOIN sectors s ON s.id = l.sector_id
ORDER BY
  s.sort_order,
  l.sort_order,
  e.sort_order,
  e.id;
    `);

    return result.rows;
  };

  // lấy ds đề thi theo levelId
  const getListExamByLevelId = async (levelID) => {
    const result = await fastify.db.query(
      `
        SELECT
          e.id,
          e.title,
          e.description,
          e.duration_minutes,
          e.passing_score,
          e.show_result,
          e.show_answers_after_submit,
          e.is_active,
          e.sort_order
        FROM exams e
        WHERE e.level_id = $1
          AND e.is_active = true
           ORDER BY e.sort_order, e.id
      `,
      [levelID],
    );

    return result.rows;
  };

  // Lấy một đề thi theo ID
  const getExamById = async (id) => {
    const result = await fastify.db.query(
      `
        SELECT
          e.id,
          e.title,
          e.description,
          e.duration_minutes,
          e.passing_score,
          e.show_result,
          e.show_answers_after_submit,
          e.is_active,
          e.sort_order,
          l.id AS level_id,
          l.name AS level_name,
          s.id AS sector_id,
          s.name AS sector_name
        FROM exams e
        JOIN levels l ON l.id = e.level_id
        JOIN sectors s ON s.id = l.sector_id
        WHERE e.id = $1
          AND e.is_active = true
      `,
      [id],
    );

    return result.rows[0] ?? null;
  };

  // Lấy danh sách câu hỏi và đáp án theo ID đề thi
  const getQuestionsByExamId = async (examId) => {
    const result = await fastify.db.query(
      `
        SELECT
          q.id AS question_id,
          q.question_text,
          q.sort_order AS question_sort_order,
          a.id AS answer_id,
          a.answer_key,
          a.answer_text,
          a.sort_order AS answer_sort_order
        FROM questions q
        LEFT JOIN answers a
          ON a.question_id = q.id
        WHERE q.exam_id = $1
        ORDER BY
          q.sort_order ASC,
          q.id ASC,
          a.sort_order ASC,
          a.id ASC
      `,
      [examId],
    );
    //$1 là vị trí của tham số thứ nhất trong câu SQL.
    //[examId] là mảng chứa giá trị truyền vào để thay thế $1.

    const questions = [];
    const questionMap = new Map();
    // Map là một kiểu dữ liệu trong JavaScript, cho phép lưu trữ dữ liệu theo cặp:
    // - Key: Khóa.
    // - Value: Giá trị.
    // result.rows: Danh sách dữ liệu PostgreSQL trả về.
    // for...of: Vòng lặp qua từng phần tử.
    // row: Đại diện cho một dòng dữ liệu trong mỗi lượt lặp.
    for (const row of result.rows) {
      let question = questionMap.get(row.question_id);

      if (!question) {
        question = {
          id: row.question_id,
          question_text: row.question_text,
          sort_order: row.question_sort_order,
          answers: [],
        };

        questionMap.set(row.question_id, question);
        questions.push(question);
      }

      if (row.answer_id !== null) {
        question.answers.push({
          id: row.answer_id,
          answer_key: row.answer_key,
          answer_text: row.answer_text,
          sort_order: row.answer_sort_order,
        });
      }
    }

    return questions;
  };

  // Lấy danh sách câu hỏi và đáp án kèm đáp án đúng dành cho Admin
  const getQuestionsWithCorrectAnswersByExamId = async (examId) => {
    const result = await fastify.db.query(
      `
      SELECT
        q.id AS question_id,
        q.question_text,
        q.sort_order AS question_sort_order,

        a.id AS answer_id,
        a.answer_key,
        a.answer_text,
        a.sort_order AS answer_sort_order,
        a.is_correct

      FROM questions q

      LEFT JOIN answers a
        ON a.question_id = q.id

      WHERE q.exam_id = $1

      ORDER BY
        q.sort_order ASC,
        q.id ASC,
        a.sort_order ASC,
        a.id ASC
    `,
      [examId],
    );

    const questions = [];
    const questionMap = new Map();

    for (const row of result.rows) {
      let question = questionMap.get(row.question_id);

      if (!question) {
        question = {
          id: row.question_id,
          question_text: row.question_text,
          sort_order: row.question_sort_order,
          answers: [],
        };

        questionMap.set(row.question_id, question);
        questions.push(question);
      }

      if (row.answer_id !== null) {
        question.answers.push({
          id: row.answer_id,
          answer_key: row.answer_key,
          answer_text: row.answer_text,
          sort_order: row.answer_sort_order,
          is_correct: row.is_correct,
        });
      }
    }

    return questions;
  };

  const updateQuestionWithAnswers = async (
    questionId,
    questionText,
    answers,
  ) => {
    const client = await fastify.db.connect();

    try {
      await client.query("BEGIN");

      // 1. Kiểm tra câu hỏi có tồn tại không
      const questionResult = await client.query(
        `
        SELECT id
        FROM questions
        WHERE id = $1
        FOR UPDATE
      `,
        [questionId],
      );

      if (questionResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return null;
      }

      // 2. Lấy ID các đáp án hiện có của câu hỏi
      const answerResult = await client.query(
        `
        SELECT id
        FROM answers
        WHERE question_id = $1
        ORDER BY id
        FOR UPDATE
      `,
        [questionId],
      );

      const existingAnswerIds = answerResult.rows
        .map((answer) => Number(answer.id))
        .sort((a, b) => a - b);

      const submittedAnswerIds = answers
        .map((answer) => Number(answer.id))
        .sort((a, b) => a - b);

      // 3. Đảm bảo các đáp án gửi lên đúng là đáp án của câu hỏi này
      if (
        existingAnswerIds.length !== 4 ||
        submittedAnswerIds.length !== 4 ||
        new Set(submittedAnswerIds).size !== 4 ||
        existingAnswerIds.some((id, index) => id !== submittedAnswerIds[index])
      ) {
        throw new Error("Danh sách đáp án không hợp lệ");
      }

      // 4. Cập nhật nội dung câu hỏi
      await client.query(
        `
        UPDATE questions
        SET question_text = $1
        WHERE id = $2
      `,
        [questionText, questionId],
      );

      // 5. Cập nhật từng đáp án
      for (const answer of answers) {
        await client.query(
          `
          UPDATE answers
          SET
            answer_text = $1,
            is_correct = $2
          WHERE id = $3
            AND question_id = $4
        `,
          [answer.answer_text, answer.is_correct, answer.id, questionId],
        );
      }

      await client.query("COMMIT");

      return {
        id: questionId,
        question_text: questionText,
        answers,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  };

  // Tạo đề thi mới
  const createExam = async (examData) => {
    const {
      title,
      description,
      level_id,
      duration_minutes,
      passing_score,
      is_active,
      show_result,
      show_answers_after_submit,
    } = examData;

    const result = await fastify.db.query(
      `INSERT INTO exams (
      title,
      description,
      level_id,
      duration_minutes,
      passing_score,
      is_active,
      show_result,
      show_answers_after_submit
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
      [
        title,
        description,
        level_id,
        duration_minutes,
        passing_score,
        is_active,
        show_result,
        show_answers_after_submit,
      ],
    );

    return result.rows[0];
  };


  // chỉnh sửa đề thi 
  // Lấy thông tin đề thi dành cho Admin
const getExamByIdForAdmin = async (id) => {
  const result = await fastify.db.query(
    `SELECT
      e.id,
      e.title,
      e.description,
      e.level_id,
      e.duration_minutes,
      e.passing_score,
      e.is_active,
      e.show_result,
      e.show_answers_after_submit,
      e.sort_order,
      l.name AS level_name,
      s.id AS sector_id,
      s.name AS sector_name
    FROM exams e
    JOIN levels l ON l.id = e.level_id
    JOIN sectors s ON s.id = l.sector_id
    WHERE e.id = $1`,
    [id]
  );

  return result.rows[0] || null;
};
// Cập nhật thông tin đề thi
const updateExam = async (id, examData) => {
  const {
    title,
    description,
    level_id,
    duration_minutes,
    passing_score,
    is_active,
    show_result,
    show_answers_after_submit,
  } = examData;

  const result = await fastify.db.query(
    `UPDATE exams
     SET
       title = $1,
       description = $2,
       level_id = $3,
       duration_minutes = $4,
       passing_score = $5,
       is_active = $6,
       show_result = $7,
       show_answers_after_submit = $8,
       updated_at = NOW()
     WHERE id = $9
     RETURNING *`,
    [
      title,
      description,
      level_id,
      duration_minutes,
      passing_score,
      is_active,
      show_result,
      show_answers_after_submit,
      id,
    ]
  );

  return result.rows[0] || null;
};


// Tạo đề thi + câu hỏi + đáp án trong một transaction
const createExamWithQuestions = async (examData, questions) => {
  const client = await fastify.db.connect();

  try {
    await client.query("BEGIN");

    const {
      title,
      description,
      level_id,
      duration_minutes,
      passing_score,
      is_active,
      show_result,
      show_answers_after_submit,
    } = examData;

    // Bước 1: Tạo đề thi
    const examResult = await client.query(
      `
        INSERT INTO exams (
          title,
          description,
          level_id,
          duration_minutes,
          passing_score,
          is_active,
          show_result,
          show_answers_after_submit
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `,
      [
        title,
        description,
        level_id,
        duration_minutes,
        passing_score,
        is_active,
        show_result,
        show_answers_after_submit,
      ]
    );

    const exam = examResult.rows[0];

    // Bước 2: Lưu từng câu hỏi
    for (const question of questions) {
      const questionResult = await client.query(
        `
          INSERT INTO questions (
            exam_id,
            question_text,
            sort_order
          )
          VALUES ($1, $2, $3)
          RETURNING id
        `,
        [
          exam.id,
          question.question_text,
          question.sort_order,
        ]
      );

      const questionId = questionResult.rows[0].id;

      // Bước 3: Lưu bốn đáp án của câu hỏi
      for (const answer of question.answers) {
        await client.query(
          `
            INSERT INTO answers (
              question_id,
              answer_key,
              answer_text,
              is_correct,
              sort_order
            )
            VALUES ($1, $2, $3, $4, $5)
          `,
          [
            questionId,
            answer.answer_key,
            answer.answer_text,
            answer.is_correct,
            answer.sort_order,
          ]
        );
      }
    }

    // Bước 4: Hoàn tất transaction
    await client.query("COMMIT");

    return {
      ...exam,
      total_questions: questions.length,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const addQuestionsToExam = async (examId, questions) => {
  const client = await fastify.db.connect();

  try {
    await client.query("BEGIN");

    // 1. Kiểm tra đề thi tồn tại và khóa dòng đề thi
    const examResult = await client.query(
      `
        SELECT id
        FROM exams
        WHERE id = $1
        FOR UPDATE
      `,
      [examId]
    );

    if (examResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // 2. Lấy số thứ tự lớn nhất hiện tại của đề thi
    const sortResult = await client.query(
      `
        SELECT COALESCE(MAX(sort_order), 0) AS max_sort_order
        FROM questions
        WHERE exam_id = $1
      `,
      [examId]
    );

    // Ví dụ: đề thi đang có 10 câu thì nextSortOrder = 11
    let nextSortOrder =
      Number(sortResult.rows[0].max_sort_order) + 1;

    const createdQuestions = [];

    // 3. Thêm từng câu hỏi
    for (const question of questions) {
      const questionResult = await client.query(
        `
          INSERT INTO questions (
            exam_id,
            question_text,
            sort_order
          )
          VALUES ($1, $2, $3)
          RETURNING id, question_text, sort_order
        `,
        [
          examId,
          question.question_text.trim(),
          nextSortOrder,
        ]
      );

      const savedQuestion = questionResult.rows[0];

      // 4. Thêm bốn đáp án
      const savedAnswers = [];

      for (let i = 0; i < question.answers.length; i++) {
        const answer = question.answers[i];

        const answerResult = await client.query(
          `
            INSERT INTO answers (
              question_id,
              answer_key,
              answer_text,
              is_correct,
              sort_order
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
          `,
          [
            savedQuestion.id,
            answer.answer_key,
            answer.answer_text.trim(),
            answer.is_correct,
            i + 1,
          ]
        );

        savedAnswers.push(answerResult.rows[0]);
      }

      createdQuestions.push({
        id: savedQuestion.id,
        question_text: savedQuestion.question_text,
        sort_order: savedQuestion.sort_order,
        answers: savedAnswers,
      });

      // Câu tiếp theo tăng số thứ tự lên 1
      nextSortOrder++;
    }

    await client.query("COMMIT");

    return {
      exam_id: examId,
      total_questions: createdQuestions.length,
      questions: createdQuestions,
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

  // Lấy một đề thi theo ID
  const getExamByIdforAdmin1 = async (id) => {
    const result = await fastify.db.query(
      `
        SELECT
          e.id,
          e.title,
          e.description,
          e.duration_minutes,
          e.passing_score,
          e.show_result,
          e.show_answers_after_submit,
          e.is_active,
          e.sort_order
        FROM exams e
        WHERE e.id = $1
      `,
      [id],
    );

    return result.rows[0] ?? null;
  };


  // xóa 
  const deleteQuestionById = async (questionId) => {
  const client = await fastify.db.connect();

  try {
    await client.query("BEGIN");

    // Bước 1: Xóa các đáp án thuộc câu hỏi
    await client.query(
      `
        DELETE FROM answers
        WHERE question_id = $1
      `,
      [questionId]
    );

    // Bước 2: Xóa câu hỏi
    const result = await client.query(
      `
        DELETE FROM questions
        WHERE id = $1
        RETURNING id
      `,
      [questionId]
    );

    // Không tìm thấy câu hỏi
    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query("COMMIT");

    return result.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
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
    updateExam,
    createExamWithQuestions,
    addQuestionsToExam,
    getExamByIdforAdmin1,
    deleteQuestionById
  };
}
