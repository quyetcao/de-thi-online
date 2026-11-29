import { useState } from "react";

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
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
} from "@mui/material";

import { Search, Add, Edit, Delete, ArrowBack } from "@mui/icons-material";

import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import {
  fetchExamQuestionsAdmin,
  updateQuestionAdmin,
} from "../../../../../redux/admin/exam/adminExamThunk";

const QuestionManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { examId } = useParams();
  console.log(".....", examId);

  // Dữ liệu minh họa
  const [search, setSearch] = useState("");

  const { questions, loading, error } = useSelector(
    (state) => state.examQuestionAdmin,
  );

  useEffect(() => {
    if (examId) {
      dispatch(fetchExamQuestionsAdmin(examId));
    }
  }, [dispatch, examId]);
  console.log("show danh sách", questions);

  const filteredQuestions = questions.filter((question) =>
    question.question_text.toLowerCase().includes(search.toLowerCase()),
  );
  //// chỉnh sửa
  // Trạng thái mở/đóng form
  const [openEdit, setOpenEdit] = useState(false);

  // Câu hỏi đang được chỉnh sửa
  const [editingQuestion, setEditingQuestion] = useState(null);

  // Mở form chỉnh sửa
  const handleOpenEdit = (question) => {
    const correctAnswer = question.answers.find((answer) => answer.is_correct);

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

  // Đóng form
  const handleCloseEdit = () => {
    setOpenEdit(false);
    setEditingQuestion(null);
  };

  // Thay đổi nội dung câu hỏi
  const handleQuestionChange = (value) => {
    setEditingQuestion((prev) => ({
      ...prev,
      content: value,
    }));
  };

  // Thay đổi nội dung đáp án
  const handleAnswerChange = (answerId, value) => {
    setEditingQuestion((prev) => ({
      ...prev,
      answers: prev.answers.map((answer) =>
        answer.id === answerId ? { ...answer, content: value } : answer,
      ),
    }));
  };

  // Chọn đáp án đúng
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

  // Lưu chỉnh sửa trên giao diện
  const handleSaveEdit = async () => {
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

      // Lấy lại danh sách câu hỏi mới nhất
      await dispatch(fetchExamQuestionsAdmin(examId)).unwrap();

      handleCloseEdit();
    } catch (error) {
      console.error("Lỗi cập nhật câu hỏi:", error);
    }
  };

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
            Danh sách câu hỏi của đề thi #{examId}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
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

            <Chip label="Đang quản lý" color="success" sx={{ mt: 1 }} />
          </Box>
        </Stack>
      </Paper>
      {/* SEARCH */}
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
      {/* QUESTION LIST */}
      <Stack spacing={2}>
        {filteredQuestions.length > 0 ? (
          filteredQuestions.map((question, index) => (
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
                  label={`Câu hỏi ${index + 1}`}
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

                  <IconButton color="error" size="small" title="Xóa">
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
                      bgcolor: answer.is_correct ? "#e8f5e9" : "#f8fafc",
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
                      <Chip label="Đáp án đúng" color="success" size="small" />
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
              Không tìm thấy câu hỏi phù hợp.
            </Typography>
          </Paper>
        )}
      </Stack>
      {/* PAGINATION */}
      <Stack alignItems="center" mt={4}>
        <Pagination count={1} page={1} color="primary" shape="rounded" />
      </Stack>
      // chỉnh sửa
      {/* FORM CHỈNH SỬA CÂU HỎI */}
      <Dialog open={openEdit} onClose={handleCloseEdit} fullWidth maxWidth="md">
        <DialogTitle fontWeight={700}>Chỉnh sửa câu hỏi</DialogTitle>

        <DialogContent dividers>
          {editingQuestion && (
            <Stack spacing={3} sx={{ pt: 1 }}>
              {/* Nội dung câu hỏi */}
              <Box>
                <Typography fontWeight={600} mb={1}>
                  Nội dung câu hỏi
                </Typography>

                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  value={editingQuestion.content}
                  onChange={(e) => handleQuestionChange(e.target.value)}
                  placeholder="Nhập nội dung câu hỏi..."
                />
              </Box>

              <Divider />

              {/* Danh sách đáp án */}
              <Box>
                <Typography fontWeight={600} mb={2}>
                  Danh sách đáp án
                </Typography>

                <Typography variant="body2" color="text.secondary" mb={2}>
                  Chọn một đáp án đúng cho câu hỏi.
                </Typography>

                <FormControl fullWidth>
                  <RadioGroup
                    value={editingQuestion.correctAnswerId}
                    onChange={(e) => handleCorrectAnswerChange(e.target.value)}
                  >
                    <Stack spacing={2}>
                      {editingQuestion.answers.map((answer, index) => (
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
                            direction={{ xs: "column", sm: "row" }}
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
                                handleAnswerChange(answer.id, e.target.value)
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
                      ))}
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
