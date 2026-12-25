import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  Tooltip,
} from "@mui/material";

import {
  Add,
  Search,
  Edit,
  Delete,
  Assignment,
  AccessTime,
  Quiz,
  EmojiEvents,
  Refresh,
  Visibility,
} from "@mui/icons-material";

import { getQuestionCount } from "../../../../services/adminApi";

// Địa chỉ backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function ExamManagement() {
  const navigate = useNavigate();

  // Danh sách đề thi
  const [exams, setExams] = useState([]);

  // Trạng thái giao diện
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  // Lấy danh sách đề thi từ backend
  // Lấy danh sách tất cả đề thi từ backend
  const fetchExams = async () => {
    try {
      setLoading(true);
      setError(null);

      // Lấy token đăng nhập
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn");
      }

      const response = await fetch(`${API_URL}/api/admin/exams`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể tải danh sách đề thi");
      }

      const list = result.data || [];

      setExams(list);

      // Đếm câu hỏi của từng đề; lỗi thì hiện dấu gạch
      const counts = await Promise.all(
        list.map((exam) => getQuestionCount(exam.id).catch(() => null)),
      );

      setExams(
        list.map((exam, index) => ({
          ...exam,
          question_count: counts[index],
        })),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  // Gọi API khi trang được mở
  useEffect(() => {
    fetchExams();
  }, []);

  // Tìm kiếm đề thi
  const filteredExams = useMemo(() => {
    return exams.filter((exam) =>
      exam.title?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [exams, search]);

  // Thống kê
  const totalExams = exams.length;

  const activeExams = exams.filter(
    (exam) => exam.is_active === true || exam.is_active === "true",
  ).length;

  const draftExams = exams.length - activeExams;

  // Chuyển đến trang tạo đề thi
  const handleCreateExam = () => {
    navigate("/admin/exams/create");
  };

  // Chuyển đến trang chỉnh sửa
  const handleEditExam = (id) => {
    navigate(`/admin/exams/edit/${id}`);
  };
  // Chuyển đến quản lý câu hỏi
  const handleManageQuestions = (id) => {
    navigate(`/admin/exams/${id}/questions`);
  };

  return (
    <Box sx={{ width: "100%" }}>
      {/* HEADER */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Quản lý đề thi
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Quản lý danh sách đề thi và ngân hàng câu hỏi
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleCreateExam}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            py: 1.2,
          }}
        >
          Tạo đề thi mới
        </Button>
      </Stack>

      {/* THỐNG KÊ */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <StatCard
          title="Tổng đề thi"
          value={totalExams}
          icon={<Assignment />}
          color="#1976D2"
          loading={loading}
        />

        <StatCard
          title="Đang hoạt động"
          value={activeExams}
          icon={<Visibility />}
          color="#2E7D32"
          loading={loading}
        />

        <StatCard
          title="Bản nháp"
          value={draftExams}
          icon={<Edit />}
          color="#ED8C02"
          loading={loading}
        />
      </Box>

      {/* DANH SÁCH */}
      <Card
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={2}
            mb={3}
          >
            <Typography variant="h6" fontWeight={700}>
              Danh sách đề thi
            </Typography>

            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                placeholder="Tìm kiếm đề thi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{
                  width: { xs: "100%", sm: 260 },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              <Tooltip title="Tải lại danh sách">
                <IconButton onClick={fetchExams}>
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>

          {/* LOADING */}
          {loading && (
            <Box display="flex" justifyContent="center" py={6}>
              <CircularProgress />
            </Box>
          )}

          {/* ERROR */}
          {!loading && error && (
            <Alert
              severity="error"
              action={
                <Button color="inherit" onClick={fetchExams}>
                  Thử lại
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* EMPTY */}
          {!loading && !error && filteredExams.length === 0 && (
            <Box textAlign="center" py={6}>
              <Assignment
                sx={{
                  fontSize: 55,
                  color: "text.disabled",
                  mb: 1,
                }}
              />

              <Typography fontWeight={600}>
                {search ? "Không tìm thấy đề thi" : "Chưa có đề thi nào"}
              </Typography>

              <Typography variant="body2" color="text.secondary" mt={1}>
                {search
                  ? "Thử tìm kiếm bằng tên khác"
                  : "Hãy tạo đề thi đầu tiên của bạn"}
              </Typography>
            </Box>
          )}

          {/* EXAM LIST */}
          {!loading && !error && filteredExams.length > 0 && (
            <Stack spacing={2}>
              {filteredExams.map((exam) => (
                <ExamCard
                  key={exam.id}
                  exam={exam}
                  onEdit={handleEditExam}
                  onManageQuestions={handleManageQuestions}
                />
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

// COMPONENT THỐNG KÊ
function StatCard({ title, value, icon, color, loading }) {
  return (
    <Card
      elevation={0}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
      }}
    >
      <CardContent>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>

            <Typography variant="h4" fontWeight={700} mt={1}>
              {loading ? "..." : value}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: `${color}15`,
              color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

// COMPONENT HIỂN THỊ MỘT ĐỀ THI
function ExamCard({ exam, onEdit, onManageQuestions }) {
  const active = exam.is_active === true;

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 2,
        transition: "0.2s",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: 1,
        },
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Stack spacing={2}>
          {/* TÊN VÀ TRẠNG THÁI */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
          >
            <Typography fontWeight={700}>{exam.title}</Typography>

            <Chip
              size="small"
              label={active ? "Đang hoạt động" : "Bản nháp"}
              color={active ? "success" : "default"}
              variant="outlined"
            />
          </Stack>

          {/* MÔ TẢ */}
          {exam.description && (
            <Typography variant="body2" color="text.secondary">
              {exam.description}
            </Typography>
          )}

          <Divider />

          {/* THÔNG TIN ĐỀ THI */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2.5,
            }}
          >
            <InfoItem
              icon={<AccessTime />}
              label={`${exam.duration_minutes ?? 0} phút`}
            />

            <InfoItem
              icon={<Quiz />}
              label={`${exam.question_count ?? "—"} câu hỏi`}
            />

            <InfoItem
              icon={<EmojiEvents />}
              label={`Điểm đạt: ${exam.passing_score ?? 0}`}
            />
          </Box>

          {/* NGÀNH VÀ BẬC HỌC */}
          <Typography variant="caption" color="text.secondary">
            {exam.sector_name || "Chưa xác định ngành"}
            {" · "}
            {exam.level_name || "Chưa xác định bậc học"}
          </Typography>

          <Divider />

          {/* ACTIONS */}
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Assignment />}
              onClick={() => onManageQuestions(exam.id)}
            >
              Quản lý câu hỏi
            </Button>

            <Button
              size="small"
              variant="contained"
              startIcon={<Edit />}
              onClick={() => onEdit(exam.id)}
            >
              Chỉnh sửa
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

// COMPONENT THÔNG TIN
function InfoItem({ icon, label }) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.7}>
      <Box
        sx={{
          display: "flex",
          color: "text.secondary",
        }}
      >
        {icon}
      </Box>

      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
}
