import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Admin xem từng câu trong một bài đã nộp
export default function AttemptDetailDialog({ attempt, onClose }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");

  const attemptId = attempt?.id;

  useEffect(() => {
    if (!attemptId) return;

    let ignore = false;

    const loadDetail = async () => {
      setDetail(null);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/api/admin/exam-attempts/${attemptId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          },
        );
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Không thể tải chi tiết bài làm");
        }

        if (!ignore) setDetail(result.data);
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    };

    loadDetail();

    return () => {
      ignore = true;
    };
  }, [attemptId]);

  return (
    <Dialog open={Boolean(attempt)} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 700 }}>
        Bài làm của {attempt?.username}
      </DialogTitle>

      <DialogContent dividers>
        {error && <Alert severity="error">{error}</Alert>}

        {!error && !detail && (
          <Box textAlign="center" py={4}>
            <CircularProgress />
          </Box>
        )}

        {detail && (
          <Stack spacing={2}>
            <Typography fontWeight={600}>
              Điểm {detail.attempt.score}, đúng {detail.attempt.correct_answers}/
              {detail.attempt.total_questions} câu
            </Typography>

            {detail.answers.map((item, index) => (
              <Box
                key={item.question_id}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: item.is_correct ? "success.light" : "error.light",
                }}
              >
                <Typography fontWeight={600} mb={1}>
                  Câu {index + 1}: {item.question_text}
                </Typography>

                <Typography
                  variant="body2"
                  color={item.is_correct ? "success.main" : "error.main"}
                >
                  {item.selected_answer_id
                    ? `Đã chọn: ${item.selected_answer_key}. ${item.selected_answer_text}`
                    : "Chưa chọn đáp án"}
                </Typography>

                {!item.is_correct && (
                  <Typography variant="body2" color="success.main">
                    Đáp án đúng: {item.correct_answer_key}.{" "}
                    {item.correct_answer_text}
                  </Typography>
                )}
              </Box>
            ))}
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
}
