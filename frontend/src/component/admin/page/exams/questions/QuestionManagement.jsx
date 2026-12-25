
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Stack,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
} from "@mui/material";

import {
  Search,
  Add,
  Edit,
  Delete,
  ArrowBack,
} from "@mui/icons-material";

import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  DeleteQuestionAdmin,
  fetchExamQuestionsAdmin,
  updateQuestionAdmin,
} from "../../../../../redux/admin/exam/adminExamThunk";
import { removeQuestion } from "../../../../../redux/admin/exam/adminExamSlice";

const createEmptyQuestion = () => ({
  question_text: "",
  answers: [
    { answer_key: "A", answer_text: "", is_correct: false },
    { answer_key: "B", answer_text: "", is_correct: false },
    { answer_key: "C", answer_text: "", is_correct: false },
    { answer_key: "D", answer_text: "", is_correct: false },
  ],
});

const QuestionManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { examId } = useParams();

  // ==============================
  // 1. LẤY DANH SÁCH CÂU HỎI
  // ==============================

  const [search, setSearch] = useState("");

  const { exam, questions = [], loading, error } = useSelector(
    (state) => state.examQuestionAdmin,
  );

  useEffect(() => {
    if (examId) {
      dispatch(fetchExamQuestionsAdmin(examId));
    }
  }, [dispatch, examId]);

  const filteredQuestions = (questions || []).filter((question) =>
    question.question_text?.toLowerCase().includes(search.toLowerCase()),
  );
  // ==============================
  // 1.1. XÓA CÂU HỎI handledelete(question)
  // ==============================

const handleDelete = async (question) => {
  if (!window.confirm("Bạn có chắc muốn xóa câu hỏi này không?")) return;

  try {
    await dispatch(
      DeleteQuestionAdmin(question.id)
    ).unwrap();

    // Xóa câu hỏi khỏi Redux ngay lập tức
    dispatch(removeQuestion(question.id));

  } catch (error) {
    console.log("Lỗi xóa câu hỏi:", error);
  }
};
  // ==============================
  // 2. CHỈNH SỬA CÂU HỎI handledelete(question)
  // ==============================

  const [openEdit, setOpenEdit] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  const handleOpenEdit = (question) => {
    const correctAnswer = question.answers.find(
      (answer) => answer.is_correct,
    );

    setEditingQuestion({
      ...question,
      content: question.question_text,
      correctAnswerId: correctAnswer ? String(correctAnswer.id) : "",
      answers: question.answers.map((answer) => ({
        ...answer,
        content: answer.answer_text,
      })),
    });

    setOpenEdit(true);
  };

  const handleCloseEdit = () => {
    setOpenEdit(false);
    setEditingQuestion(null);
  };

  const handleQuestionChange = (value) => {
    setEditingQuestion((prev) => ({
      ...prev,
      content: value,
    }));
  };

  const handleAnswerChange = (answerId, value) => {
    setEditingQuestion((prev) => ({
      ...prev,
      answers: prev.answers.map((answer) =>
        answer.id === answerId
          ? { ...answer, content: value }
          : answer,
      ),
    }));
  };

  const handleCorrectAnswerChange = (answerId) => {
    setEditingQuestion((prev) => ({
      ...prev,
      correctAnswerId: answerId,
      answers: prev.answers.map((answer) => ({
        ...answer,
        is_correct: String(answer.id) === answerId,
      })),
    }));
  };

  const handleSaveEdit = async () => {
    if (!editingQuestion) return;

    const questionData = {
      question_text: editingQuestion.content,
      answers: editingQuestion.answers.map((answer) => ({
        id: answer.id,
        answer_text: answer.content,
        is_correct: answer.is_correct,
      })),
    };

    try {
      await dispatch(
        updateQuestionAdmin({
          questionId: editingQuestion.id,
          questionData,
        }),
      ).unwrap();

      await dispatch(fetchExamQuestionsAdmin(examId)).unwrap();

      handleCloseEdit();
    } catch (error) {
      console.error("Lỗi cập nhật câu hỏi:", error);
    }
  };

  // ==============================
  // 3. THÊM CÂU HỎI
  // ==============================

  const [openAdd, setOpenAdd] = useState(false);

  // single: nhập từng câu
  // bulk: nhập nhiều câu bằng văn bản
  const [addMode, setAddMode] = useState("");

  const [newQuestion, setNewQuestion] = useState(
    createEmptyQuestion(),
  );

  const [bulkText, setBulkText] = useState("");
  const [previewQuestions, setPreviewQuestions] = useState([]);

  const [addError, setAddError] = useState("");
  const [savingQuestions, setSavingQuestions] = useState(false);

  // Mở chức năng thêm câu hỏi
  const handleOpenAdd = () => {
    setOpenAdd(true);
    setAddMode("");
    setAddError("");
    setBulkText("");
    setPreviewQuestions([]);
    setNewQuestion(createEmptyQuestion());
  };

  // Đóng chức năng thêm câu hỏi
  const handleCloseAdd = () => {
    if (savingQuestions) return;

    setOpenAdd(false);
    setAddMode("");
    setAddError("");
    setBulkText("");
    setPreviewQuestions([]);
    setNewQuestion(createEmptyQuestion());
  };

  // ==============================
  // 4. PHÂN TÍCH VĂN BẢN
  // ==============================

  const parseQuestions = (text) => {
    const blocks = text
      .trim()
      .split(/(?=^Câu\s*\d+\s*:)/im)
      .filter((item) => item.trim());

    if (blocks.length === 0) {
      throw new Error("Không tìm thấy câu hỏi trong văn bản");
    }

    const parsed = [];

    for (let i = 0; i < blocks.length; i++) {
      const lines = blocks[i]
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const questionLine = lines.find((line) =>
        /^Câu\s*\d+\s*:/i.test(line),
      );

      if (!questionLine) {
        throw new Error(
          `Không tìm thấy nội dung câu hỏi ở câu thứ ${i + 1}`,
        );
      }

      const question_text = questionLine.replace(
        /^Câu\s*\d+\s*:\s*/i,
        "",
      );

      if (!question_text.trim()) {
        throw new Error(`Câu ${i + 1} chưa có nội dung`);
      }

      const answers = ["A", "B", "C", "D"].map((key) => {
        const answerRegex = new RegExp(
          `^${key}\\s*[.)\\-:]\\s*(.+)$`,
          "i",
        );

        const answerLine = lines.find((line) =>
          answerRegex.test(line),
        );

        if (!answerLine) {
          throw new Error(
            `Câu ${i + 1} đang thiếu đáp án ${key}`,
          );
        }

        const match = answerLine.match(answerRegex);
        const answer_text = match?.[1]?.trim() || "";

        if (!answer_text) {
          throw new Error(
            `Đáp án ${key} của câu ${i + 1} đang bị trống`,
          );
        }

        return {
          answer_key: key,
          answer_text,
          is_correct: false,
        };
      });

      const correctLine = lines.find((line) =>
        /^Đáp án\s*:/i.test(line),
      );

      if (!correctLine) {
        throw new Error(
          `Câu ${i + 1} chưa có dòng Đáp án`,
        );
      }

      const correctKey = correctLine
        .replace(/^Đáp án\s*:\s*/i, "")
        .trim()
        .toUpperCase();

      if (!["A", "B", "C", "D"].includes(correctKey)) {
        throw new Error(
          `Đáp án đúng của câu ${i + 1} phải là A, B, C hoặc D`,
        );
      }

      parsed.push({
        question_text,
        answers: answers.map((answer) => ({
          ...answer,
          is_correct: answer.answer_key === correctKey,
        })),
      });
    }

    return parsed;
  };

  // Nhấn nút phân tích văn bản
  const handlePreviewBulk = () => {
    try {
      const result = parseQuestions(bulkText);

      setPreviewQuestions(result);
      setAddError("");
    } catch (error) {
      setPreviewQuestions([]);
      setAddError(error.message);
    }
  };

  // ==============================
  // 5. LƯU CÂU HỎI VÀO BACKEND
  // ==============================

  const handleSaveQuestions = async () => {
    let questionsToSave = [];

    if (addMode === "single") {
      questionsToSave = [newQuestion];
    }

    if (addMode === "bulk") {
      questionsToSave = previewQuestions;
    }

    if (!examId) {
      setAddError("Không tìm thấy mã đề thi");
      return;
    }

    if (questionsToSave.length === 0) {
      setAddError("Chưa có câu hỏi nào để lưu");
      return;
    }

    // Kiểm tra dữ liệu trước khi gửi
    for (let i = 0; i < questionsToSave.length; i++) {
      const question = questionsToSave[i];

      if (!question.question_text.trim()) {
        setAddError(`Câu ${i + 1} chưa có nội dung`);
        return;
      }

      if (
        question.answers.length !== 4 ||
        question.answers.some(
          (answer) => !answer.answer_text.trim(),
        )
      ) {
        setAddError(`Câu ${i + 1} phải có đủ 4 đáp án`);
        return;
      }

      const correctCount = question.answers.filter(
        (answer) => answer.is_correct,
      ).length;

      if (correctCount !== 1) {
        setAddError(
          `Câu ${i + 1} phải có chính xác một đáp án đúng`,
        );
        return;
      }
    }

    try {
      setSavingQuestions(true);
      setAddError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Bạn cần đăng nhập để thực hiện chức năng này");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/exams/${examId}/questions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            questions: questionsToSave,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Không thể thêm câu hỏi",
        );
      }

      // Lấy lại danh sách câu hỏi mới nhất
      await dispatch(
        fetchExamQuestionsAdmin(examId),
      ).unwrap();

      setOpenAdd(false);
      setAddMode("");
      setBulkText("");
      setPreviewQuestions([]);
      setNewQuestion(createEmptyQuestion());

    } catch (error) {
      console.error("Lỗi thêm câu hỏi:", error);
      setAddError(error.message || "Có lỗi xảy ra khi thêm câu hỏi");
    } finally {
      setSavingQuestions(false);
    }
  };

  // ==============================
  // 6. GIAO DIỆN
  // ==============================

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* HEADER */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate("/admin/exams")}
            sx={{ mb: 1 }}
          >
            Quay lại
          </Button>

          <Typography variant="h5" fontWeight={700}>
            Quản lý câu hỏi
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            {exam?.title || `Đề thi #${examId}`}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAdd}
          sx={{
            bgcolor: "#1976d2",
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          Thêm câu hỏi
        </Button>
      </Stack>

      {/* THỐNG KÊ */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          border: "1px solid #e5e7eb",
          borderRadius: 3,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          justifyContent="space-between"
        >
          <Box>
            <Typography color="text.secondary" variant="body2">
              Tổng số câu hỏi
            </Typography>

            <Typography variant="h4" fontWeight={700}>
              {questions.length}
            </Typography>
          </Box>

          <Box>
            <Typography color="text.secondary" variant="body2">
              Số đáp án mỗi câu
            </Typography>

            <Typography variant="h4" fontWeight={700}>
              04
            </Typography>
          </Box>

          <Box>
            <Typography color="text.secondary" variant="body2">
              Trạng thái
            </Typography>

            <Chip
              label={exam?.is_active ? "Đang hoạt động" : "Bản nháp"}
              color={exam?.is_active ? "success" : "default"}
              sx={{ mt: 1 }}
            />
          </Box>
        </Stack>
      </Paper>

      {/* TÌM KIẾM */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          border: "1px solid #e5e7eb",
          borderRadius: 3,
        }}
      >
        <TextField
          fullWidth
          placeholder="Tìm kiếm nội dung câu hỏi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
            },
          }}
        />
      </Paper>

      {/* DANH SÁCH CÂU HỎI */}
      {loading ? (
        <Typography textAlign="center" py={4}>
          Đang tải danh sách câu hỏi...
        </Typography>
      ) : error ? (
        <Typography color="error" textAlign="center" py={4}>
          {typeof error === "string"
            ? error
            : "Không thể tải danh sách câu hỏi"}
        </Typography>
      ) : (
        <Stack spacing={2}>
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((question) => (
              <Paper
                key={question.id}
                elevation={0}
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid #e5e7eb",
                  borderRadius: 3,
                }}
              >
                {/* QUESTION HEADER */}
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={1}
                  mb={2}
                >
                  <Chip
                    label={`Câu hỏi ${questions.indexOf(question) + 1}`}
                    color="primary"
                    variant="outlined"
                  />

                  <Stack direction="row" spacing={1}>
                    <IconButton
                      color="primary"
                      size="small"
                      title="Chỉnh sửa"
                      onClick={() => handleOpenEdit(question)}
                    >
                      <Edit />
                    </IconButton>

                    <IconButton
                      color="error"
                      size="small"
                      title="Xóa"
                      onClick={() => handleDelete(question)}
                    >
                      <Delete />
                    </IconButton>
                  </Stack>
                </Stack>

                {/* QUESTION CONTENT */}
                <Typography fontWeight={600} fontSize={16} mb={2}>
                  {question.question_text}
                </Typography>

                <Divider sx={{ mb: 2 }} />

                {/* ANSWERS */}
                <Stack spacing={1.2}>
                  {question.answers.map((answer, answerIndex) => (
                    <Box
                      key={answer.id}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        bgcolor: answer.is_correct
                          ? "#e8f5e9"
                          : "#f8fafc",
                        border: answer.is_correct
                          ? "1px solid #81c784"
                          : "1px solid #edf0f2",
                      }}
                    >
                      <Typography fontWeight={700}>
                        {String.fromCharCode(65 + answerIndex)}.
                      </Typography>

                      <Typography flex={1} fontSize={14}>
                        {answer.answer_text}
                      </Typography>

                      {answer.is_correct && (
                        <Chip
                          label="Đáp án đúng"
                          color="success"
                          size="small"
                        />
                      )}
                    </Box>
                  ))}
                </Stack>
              </Paper>
            ))
          ) : (
            <Paper
              elevation={0}
              sx={{
                p: 5,
                textAlign: "center",
                border: "1px solid #e5e7eb",
                borderRadius: 3,
              }}
            >
              <Typography color="text.secondary">
                {questions.length === 0
                  ? "Đề này chưa có câu hỏi."
                  : "Không tìm thấy câu hỏi phù hợp."}
              </Typography>
            </Paper>
          )}
        </Stack>
      )}

      {/* ================================= */}
      {/* DIALOG THÊM CÂU HỎI */}
      {/* ================================= */}

      <Dialog
        open={openAdd}
        onClose={handleCloseAdd}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle fontWeight={700}>
          Thêm câu hỏi vào đề thi
        </DialogTitle>

        <DialogContent dividers>
          {/* CHỌN HÌNH THỨC NHẬP */}
          {!addMode && (
            <Stack spacing={2} sx={{ py: 2 }}>
              <Typography color="text.secondary">
                Chọn cách bạn muốn thêm câu hỏi:
              </Typography>

              <Button
                variant="outlined"
                size="large"
                onClick={() => {
                  setAddMode("single");
                  setAddError("");
                }}
                sx={{ justifyContent: "flex-start", p: 2 }}
              >
                <Box textAlign="left">
                  <Typography fontWeight={700}>
                    Nhập từng câu hỏi
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Tạo một câu hỏi với bốn đáp án
                  </Typography>
                </Box>
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => {
                  setAddMode("bulk");
                  setAddError("");
                }}
                sx={{ justifyContent: "flex-start", p: 2 }}
              >
                <Box textAlign="left">
                  <Typography fontWeight={700}>
                    Nhập nhiều câu bằng văn bản
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Dán nội dung nhiều câu hỏi cùng lúc
                  </Typography>
                </Box>
              </Button>
            </Stack>
          )}

          {/* NHẬP TỪNG CÂU */}
          {addMode === "single" && (
            <Stack spacing={2} sx={{ py: 2 }}>
              <Button
                onClick={() => {
                  setAddMode("");
                  setAddError("");
                }}
                sx={{ alignSelf: "flex-start" }}
              >
                Quay lại
              </Button>

              <Typography fontWeight={700}>
                Nội dung câu hỏi
              </Typography>

              <TextField
                fullWidth
                multiline
                minRows={3}
                placeholder="Nhập nội dung câu hỏi..."
                value={newQuestion.question_text}
                onChange={(e) =>
                  setNewQuestion((prev) => ({
                    ...prev,
                    question_text: e.target.value,
                  }))
                }
              />

              <Divider />

              <Typography fontWeight={700}>
                Danh sách đáp án
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Chọn nút tròn bên cạnh đáp án để đánh dấu đáp án đúng.
              </Typography>

              <FormControl fullWidth>
                <RadioGroup
                  value={
                    newQuestion.answers.find(
                      (answer) => answer.is_correct,
                    )?.answer_key || ""
                  }
                  onChange={(e) => {
                    const selectedKey = e.target.value;

                    setNewQuestion((prev) => ({
                      ...prev,
                      answers: prev.answers.map((answer) => ({
                        ...answer,
                        is_correct:
                          answer.answer_key === selectedKey,
                      })),
                    }));
                  }}
                >
                  <Stack spacing={2}>
                    {newQuestion.answers.map((answer, index) => (
                      <Paper
                        key={answer.answer_key}
                        variant="outlined"
                        sx={{ p: 2, borderRadius: 2 }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          alignItems="center"
                          spacing={2}
                        >
                          <FormControlLabel
                            value={answer.answer_key}
                            control={<Radio color="success" />}
                            label={`Đáp án ${answer.answer_key}`}
                            sx={{ minWidth: 125 }}
                          />

                          <TextField
                            fullWidth
                            size="small"
                            placeholder={`Nhập đáp án ${answer.answer_key}`}
                            value={answer.answer_text}
                            onChange={(e) => {
                              const value = e.target.value;

                              setNewQuestion((prev) => ({
                                ...prev,
                                answers: prev.answers.map(
                                  (item, i) =>
                                    i === index
                                      ? {
                                          ...item,
                                          answer_text: value,
                                        }
                                      : item,
                                ),
                              }));
                            }}
                          />

                          {answer.is_correct && (
                            <Chip
                              label="Đáp án đúng"
                              color="success"
                              size="small"
                            />
                          )}
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                </RadioGroup>
              </FormControl>
            </Stack>
          )}

          {/* NHẬP NHIỀU CÂU BẰNG VĂN BẢN */}
          {addMode === "bulk" && (
            <Stack spacing={2} sx={{ py: 2 }}>
              <Button
                onClick={() => {
                  setAddMode("");
                  setAddError("");
                }}
                sx={{ alignSelf: "flex-start" }}
              >
                Quay lại
              </Button>

              <Typography fontWeight={700}>
                Dán nội dung câu hỏi
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Mỗi câu cần có nội dung, đủ đáp án A, B, C, D
                và dòng xác định đáp án đúng.
              </Typography>

              <TextField
                fullWidth
                multiline
                minRows={12}
                value={bulkText}
                onChange={(e) => {
                  setBulkText(e.target.value);
                  setPreviewQuestions([]);
                  setAddError("");
                }}
                placeholder={`Câu 1: Đức Phật thành đạo dưới cội cây nào?

A. Cây đa
B. Cây bồ đề
C. Cây sala
D. Cây tre
Đáp án: B

Câu 2: Giáo lý Tứ Diệu Đế gồm bao nhiêu chân lý?

A. Hai
B. Ba
C. Bốn
D. Năm
Đáp án: C`}
              />

              <Button
                variant="outlined"
                onClick={handlePreviewBulk}
                disabled={!bulkText.trim()}
              >
                Phân tích và xem trước
              </Button>

              {/* KẾT QUẢ PHÂN TÍCH */}
              {previewQuestions.length > 0 && (
                <Paper
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 2 }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                  >
                    <Typography fontWeight={700}>
                      Kết quả phân tích
                    </Typography>

                    <Chip
                      label={`${previewQuestions.length} câu hỏi`}
                      color="success"
                    />
                  </Stack>

                  {previewQuestions.map((question, index) => (
                    <Box key={index} sx={{ mb: 2 }}>
                      <Typography fontWeight={600}>
                        Câu {index + 1}: {question.question_text}
                      </Typography>

                      {question.answers.map((answer) => (
                        <Typography
                          key={answer.answer_key}
                          variant="body2"
                          color={
                            answer.is_correct
                              ? "success.main"
                              : "text.secondary"
                          }
                          sx={{ mt: 0.5 }}
                        >
                          {answer.answer_key}. {answer.answer_text}
                          {answer.is_correct
                            ? " (Đáp án đúng)"
                            : ""}
                        </Typography>
                      ))}

                      <Divider sx={{ mt: 2 }} />
                    </Box>
                  ))}
                </Paper>
              )}
            </Stack>
          )}

          {/* HIỂN THỊ LỖI */}
          {addError && (
            <Paper
              sx={{
                p: 1.5,
                mt: 2,
                bgcolor: "#ffebee",
                borderRadius: 2,
              }}
            >
              <Typography color="error">
                {addError}
              </Typography>
            </Paper>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="inherit"
            onClick={handleCloseAdd}
            disabled={savingQuestions}
          >
            Hủy
          </Button>

          {addMode === "single" && (
            <Button
              variant="contained"
              onClick={handleSaveQuestions}
              disabled={
                savingQuestions ||
                !newQuestion.question_text.trim() ||
                newQuestion.answers.some(
                  (answer) => !answer.answer_text.trim(),
                ) ||
                newQuestion.answers.filter(
                  (answer) => answer.is_correct,
                ).length !== 1
              }
            >
              {savingQuestions ? "Đang lưu..." : "Lưu câu hỏi"}
            </Button>
          )}

          {addMode === "bulk" && (
            <Button
              variant="contained"
              onClick={handleSaveQuestions}
              disabled={
                savingQuestions ||
                previewQuestions.length === 0
              }
            >
              {savingQuestions
                ? "Đang lưu..."
                : `Lưu ${previewQuestions.length} câu hỏi`}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* ================================= */}
      {/* DIALOG CHỈNH SỬA CÂU HỎI */}
      {/* ================================= */}

      <Dialog
        open={openEdit}
        onClose={handleCloseEdit}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle fontWeight={700}>
          Chỉnh sửa câu hỏi
        </DialogTitle>

        <DialogContent dividers>
          {editingQuestion && (
            <Stack spacing={3} sx={{ pt: 1 }}>
              <Box>
                <Typography fontWeight={600} mb={1}>
                  Nội dung câu hỏi
                </Typography>

                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  value={editingQuestion.content}
                  onChange={(e) =>
                    handleQuestionChange(e.target.value)
                  }
                  placeholder="Nhập nội dung câu hỏi..."
                />
              </Box>

              <Divider />

              <Box>
                <Typography fontWeight={600} mb={2}>
                  Danh sách đáp án
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  mb={2}
                >
                  Chọn một đáp án đúng cho câu hỏi.
                </Typography>

                <FormControl fullWidth>
                  <RadioGroup
                    value={editingQuestion.correctAnswerId}
                    onChange={(e) =>
                      handleCorrectAnswerChange(e.target.value)
                    }
                  >
                    <Stack spacing={2}>
                      {editingQuestion.answers.map(
                        (answer, index) => (
                          <Paper
                            key={answer.id}
                            variant="outlined"
                            sx={{
                              p: 2,
                              borderRadius: 2,
                              borderColor: answer.is_correct
                                ? "success.main"
                                : "divider",
                              bgcolor: answer.is_correct
                                ? "success.50"
                                : "background.paper",
                            }}
                          >
                            <Stack
                              direction={{
                                xs: "column",
                                sm: "row",
                              }}
                              alignItems="center"
                              spacing={2}
                            >
                              <FormControlLabel
                                value={String(answer.id)}
                                control={<Radio color="success" />}
                                label={`Đáp án ${String.fromCharCode(
                                  65 + index,
                                )}`}
                                sx={{ minWidth: 125 }}
                              />

                              <TextField
                                fullWidth
                                size="small"
                                value={answer.content}
                                onChange={(e) =>
                                  handleAnswerChange(
                                    answer.id,
                                    e.target.value,
                                  )
                                }
                              />

                              {answer.is_correct && (
                                <Chip
                                  label="Đáp án đúng"
                                  color="success"
                                  size="small"
                                />
                              )}
                            </Stack>
                          </Paper>
                        ),
                      )}
                    </Stack>
                  </RadioGroup>
                </FormControl>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button color="inherit" onClick={handleCloseEdit}>
            Hủy
          </Button>

          <Button
            variant="contained"
            color="primary"
            onClick={handleSaveEdit}
            disabled={
              !editingQuestion ||
              !editingQuestion.content.trim() ||
              editingQuestion.answers.some(
                (answer) => !answer.content.trim(),
              ) ||
              !editingQuestion.correctAnswerId
            }
          >
            Cập nhật
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QuestionManagement;
