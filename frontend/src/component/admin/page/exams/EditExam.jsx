
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  CircularProgress,
  Alert,
} from "@mui/material";

import {
  ArrowBack,
  Save,
} from "@mui/icons-material";

import { adminGet, getQuestionCount } from "../../../../services/adminApi";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

const EditExam = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  // Lấy token đăng nhập
  const getToken = () => localStorage.getItem("token");

  // Tải danh sách bậc học
  const fetchLevels = async () => {
    const response = await fetch(`${API_URL}/api/levels`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Không thể tải danh sách bậc học");
    }

    setLevels(result.data || []);
  };

  // Tải thông tin đề thi cần chỉnh sửa
  const fetchExamDetail = async () => {
    const token = getToken();

    const response = await fetch(
      `${API_URL}/api/admin/exams/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Không thể tải thông tin đề thi");
    }

    // API chi tiết không trả level_id nên lấy từ danh sách đề
    const exams = await adminGet("/api/admin/exams");
    const exam = {
      ...exams.find((item) => String(item.id) === String(id)),
      ...result.data,
    };

    setFormData({
      title: exam.title || "",
      description: exam.description || "",
      level_id: exam.level_id || "",
      duration_minutes: exam.duration_minutes || 30,
      passing_score: exam.passing_score ?? 5,
      is_active: exam.is_active,
      show_result: exam.show_result,
      // Dữ liệu cũ có thể bật xem đáp án trong khi tắt kết quả
      show_answers_after_submit:
        exam.show_result && exam.show_answers_after_submit,
    });
  };

  // Tải dữ liệu khi mở trang
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        await Promise.all([
          fetchLevels(),
          fetchExamDetail(),
        ]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  // Cập nhật giá trị form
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

  // Lưu thay đổi
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (formData.is_active && (await getQuestionCount(id)) === 0) {
        throw new Error(
          "Đề thi chưa có câu hỏi nên chưa thể kích hoạt. Hãy lưu ở dạng bản nháp và thêm câu hỏi trước.",
        );
      }

      const token = getToken();

      const payload = {
        ...formData,
        level_id: Number(formData.level_id),
        duration_minutes: Number(formData.duration_minutes),
        passing_score: Number(formData.passing_score),
      };

      const response = await fetch(
        `${API_URL}/api/admin/exams/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Cập nhật đề thi thất bại");
      }

      setSuccess("Cập nhật đề thi thành công!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Tiêu đề */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 3,
        }}
      >
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/admin/exams")}
        >
          Quay lại
        </Button>

        <Box>
          <Typography variant="h5" fontWeight="bold">
            Chỉnh sửa đề thi
          </Typography>

          <Typography color="text.secondary">
            Cập nhật thông tin và cấu hình đề thi
          </Typography>
        </Box>
      </Box>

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

      <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="h6" fontWeight="bold" mb={3}>
            Thông tin đề thi
          </Typography>

          <Grid container spacing={3}>
            {/* Tên đề thi */}
            <Grid size={12}>
              <TextField
                fullWidth
                required
                label="Tên đề thi"
                name="title"
                value={formData.title}
                onChange={handleChange}
              />
            </Grid>

            {/* Mô tả */}
            <Grid size={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Mô tả đề thi"
                name="description"
                value={formData.description}
                onChange={handleChange}
              />
            </Grid>

            {/* Bậc học */}
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth required>
                <InputLabel>Bậc học</InputLabel>

                <Select
                  name="level_id"
                  value={formData.level_id}
                  label="Bậc học"
                  onChange={handleChange}
                >
                  {levels.map((level) => (
                    <MenuItem key={level.id} value={level.id}>
                      {level.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Thời gian */}
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                required
                type="number"
                label="Thời gian làm bài (phút)"
                name="duration_minutes"
                value={formData.duration_minutes}
                onChange={handleChange}
                inputProps={{ min: 1 }}
              />
            </Grid>

            {/* Điểm đạt */}
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                required
                type="number"
                label="Điểm đạt"
                name="passing_score"
                value={formData.passing_score}
                onChange={handleChange}
                inputProps={{ min: 0, max: 10, step: 0.1 }}
              />
            </Grid>
          </Grid>

          <Typography variant="h6" fontWeight="bold" mt={4} mb={2}>
            Cấu hình đề thi
          </Typography>

          <Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_active}
                  onChange={handleChange}
                  name="is_active"
                />
              }
              label="Kích hoạt đề thi"
            />

            <Typography variant="body2" color="text.secondary" ml={4}>
              Cho phép người dùng nhìn thấy và tham gia đề thi.
            </Typography>
          </Box>

          <Box mt={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.show_result}
                  onChange={handleChange}
                  name="show_result"
                />
              }
              label="Hiển thị kết quả sau khi nộp bài"
            />
          </Box>

          <Box mt={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.show_answers_after_submit}
                  onChange={handleChange}
                  name="show_answers_after_submit"
                  disabled={!formData.show_result}
                />
              }
              label="Cho phép xem đáp án đúng sau khi nộp bài"
            />
          </Box>

          {/* Nút lưu */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              mt: 4,
            }}
          >
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/exams")}
              disabled={saving}
            >
              Hủy
            </Button>

            <Button
              type="submit"
              variant="contained"
              startIcon={<Save />}
              disabled={saving}
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default EditExam;
