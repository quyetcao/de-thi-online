import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

import { ArrowBack, Save } from "@mui/icons-material";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function CreateExam() {
  const navigate = useNavigate();

  // Danh sách bậc học
  const [levels, setLevels] = useState([]);

  // Trạng thái giao diện
  const [loadingLevels, setLoadingLevels] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Dữ liệu đề thi
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    level_id: "",
    duration_minutes: 30,
    passing_score: 5,
    is_active: false,
    show_result: true,
    show_answers_after_submit: false,
  });

  // Lấy danh sách bậc học
  useEffect(() => {
    const fetchLevels = async () => {
      try {
        setLoadingLevels(true);

        const response = await fetch(`${API_URL}/api/levels`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Không thể tải danh sách bậc học");
        }

        setLevels(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingLevels(false);
      }
    };

    fetchLevels();
  }, []);

  // Cập nhật dữ liệu form
  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "show_result" && !checked
        ? { show_answers_after_submit: false }
        : {}),
    }));
  };

  // Gửi dữ liệu tạo đề thi
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      // Đề mới tạo luôn chưa có câu hỏi
      if (formData.is_active) {
        throw new Error(
          "Đề thi chưa có câu hỏi nên chưa thể kích hoạt. Hãy lưu ở dạng bản nháp và thêm câu hỏi trước.",
        );
      }

      const payload = {
        ...formData,
        level_id: Number(formData.level_id),
        duration_minutes: Number(formData.duration_minutes),
        passing_score: Number(formData.passing_score),
      };

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/api/admin/exams`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể tạo đề thi");
      }

      setSuccess("Tạo đề thi thành công!");

      setTimeout(() => {
        navigate("/admin/exams");
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      {/* HEADER */}
      <Stack direction="row" alignItems="center" spacing={2} mb={3}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/admin/exams")}
        >
          Quay lại
        </Button>

        <Box>
          <Typography variant="h5" fontWeight={700}>
            Tạo đề thi mới
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Nhập thông tin và thiết lập cấu hình cho đề thi
          </Typography>
        </Box>
      </Stack>

      {/* THÔNG BÁO */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
        <Stack spacing={3}>
          {/* THÔNG TIN CƠ BẢN */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={3}>
                Thông tin cơ bản
              </Typography>

              <Stack spacing={2.5}>
                <TextField
                  label="Tên đề thi"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  fullWidth
                />

                <TextField
                  label="Mô tả đề thi"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  multiline
                  rows={3}
                  fullWidth
                />

                <FormControl fullWidth required>
                  <InputLabel>Bậc học</InputLabel>

                  <Select
                    name="level_id"
                    value={formData.level_id}
                    label="Bậc học"
                    onChange={handleChange}
                    disabled={loadingLevels}
                  >
                    {levels.map((level) => (
                      <MenuItem key={level.id} value={level.id}>
                        {level.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {loadingLevels && <CircularProgress size={22} />}
              </Stack>
            </CardContent>
          </Card>

          {/* CẤU HÌNH BÀI THI */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={3}>
                Cấu hình bài thi
              </Typography>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Thời gian làm bài (phút)"
                  name="duration_minutes"
                  type="number"
                  value={formData.duration_minutes}
                  onChange={handleChange}
                  inputProps={{ min: 1 }}
                  required
                  fullWidth
                />

                <TextField
                  label="Điểm đạt"
                  name="passing_score"
                  type="number"
                  value={formData.passing_score}
                  onChange={handleChange}
                  inputProps={{ min: 0, max: 10, step: 0.1 }}
                  required
                  fullWidth
                />
              </Stack>
            </CardContent>
          </Card>

          {/* CẤU HÌNH HIỂN THỊ */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                Cấu hình sau khi nộp bài
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={2}>
                Quyết định những thông tin người dùng được xem sau khi nộp bài.
              </Typography>

              <Stack spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      name="show_result"
                      checked={formData.show_result}
                      onChange={handleChange}
                    />
                  }
                  label={
                    <Box>
                      <Typography fontWeight={600}>Hiển thị kết quả</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Cho phép người dùng xem điểm sau khi nộp bài.
                      </Typography>
                    </Box>
                  }
                />

                <FormControlLabel
                  control={
                    <Switch
                      name="show_answers_after_submit"
                      checked={formData.show_answers_after_submit}
                      onChange={handleChange}
                    />
                  }
                  label={
                    <Box>
                      <Typography fontWeight={600}>
                        Hiển thị đáp án đúng
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Cho phép người dùng xem đáp án đã chọn và đáp án đúng.
                      </Typography>
                    </Box>
                  }
                />
              </Stack>
            </CardContent>
          </Card>

          {/* TRẠNG THÁI */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Trạng thái đề thi
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                  />
                }
                label={
                  formData.is_active
                    ? "Đang hoạt động"
                    : "Lưu dưới dạng bản nháp"
                }
              />
            </CardContent>
          </Card>

          {/* BUTTON */}
          <Stack direction="row" justifyContent="flex-end" spacing={2}>
            <Button variant="outlined" onClick={() => navigate("/admin/exams")}>
              Hủy
            </Button>

            <Button
              type="submit"
              variant="contained"
              startIcon={<Save />}
              disabled={saving || loadingLevels}
            >
              {saving ? "Đang lưu..." : "Tạo đề thi"}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
