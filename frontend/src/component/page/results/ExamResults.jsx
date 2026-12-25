import { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Button,
  Chip,
  Avatar,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";

import {
  Search,
  EmojiEvents,
  People,
  TrendingUp,
  Assignment,
  Visibility,
} from "@mui/icons-material";
import { io } from "socket.io-client";
import AttemptDetailDialog from "./AttemptDetailDialog";
import { formatDate } from "../../../utils/formatDate";


const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const ExamResults = () => {
  const [selectedExam, setSelectedExam] = useState(1);
  const [search, setSearch] = useState("");
   const [searchday, setSearchday] = useState("");
  const [viewingAttempt, setViewingAttempt] = useState(null);


  // const averageScore = results.length
  //   ? (
  //       results.reduce((sum, item) => sum + item.score, 0) / results.length
  //     ).toFixed(1)
  //   : 0;

  // const highestScore = results.length
  //   ? Math.max(...results.map((item) => item.score))
  //   : 0;


  // Danh sách đề thi
  const [exams, setExams] = useState([]);
  const [allusertest, setallusertest] = useState([]);

  // Trạng thái giao diện
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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

      setExams(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  // Lấy thông tin các bài làm
  const fetchAllExams = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Lấy token đăng nhập
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn");
      }

      const response = await fetch(`${API_URL}/api/exam-attempts/${selectedExam}/management`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result1 = await response.json();

      if (!response.ok || !result1.success) {
        throw new Error(result1.message || "Không thể tải danh sách đề thi");
      }

      setallusertest(result1.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  // Gọi API khi trang được mở
  useEffect(() => {
    fetchExams();
    fetchAllExams(selectedExam);
  }, [selectedExam]);

// Kết nối Socket.IO để nhận điểm thi realtime
useEffect(() => {
  // Lấy JWT token đã lưu khi đăng nhập
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("Không tìm thấy token đăng nhập");
    return;
  }

  // Kết nối đến Backend
  const socket = io(API_URL, {
    auth: {
      token,
    },
  });

  // Kiểm tra kết nối
  socket.on("connect", () => {
    console.log("Đã kết nối Socket.IO:", socket.id);
  });

  // Lỗi kết nối
  socket.on("connect_error", (error) => {
    console.error("Lỗi kết nối Socket.IO:", error.message);
  });

  // Lắng nghe khi có học viên nộp bài
  socket.on("exam-submitted", ({ attempt }) => {
    if (!attempt) return;

    // Chỉ cập nhật nếu học viên thi đúng đề đang được chọn
    if (Number(attempt.exam_id) !== Number(selectedExam)) {
      return;
    }

    setallusertest((prev) => {
      // Kiểm tra bài thi đã tồn tại chưa
      const existingIndex = prev.findIndex(
        (item) => Number(item.id) === Number(attempt.id)
      );

      // Nếu đã có thì cập nhật dữ liệu
      if (existingIndex !== -1) {
        return prev.map((item) =>
          Number(item.id) === Number(attempt.id)
            ? { ...item, ...attempt }
            : item
        );
      }

      // Nếu chưa có thì thêm bài thi mới lên đầu danh sách
      return [attempt, ...prev];
    });

    console.log("Đã nhận kết quả thi mới:", attempt);
  });

  // Ngắt kết nối khi rời trang hoặc đổi đề thi
  return () => {
    socket.disconnect();
  };
}, [selectedExam]);



function diffIsoDates(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  // Lấy chênh lệch tuyệt đối (mili-giây)
  const diffMs = Math.abs(end - start);

  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    text: ` ${hours} Giờ ${minutes} phút ${seconds} giây`
  };
}

////////////// lọc 
const filteredResults = allusertest.filter((item) => {
  const keyword = search.toLowerCase().trim();

  // Lọc theo tên hoặc email
  const matchSearch =
    item.username?.toLowerCase().includes(keyword) ||
    item.email?.toLowerCase().includes(keyword);

  // Lọc theo ngày
 const matchDay =
  !searchday ||
  (
    item.started_at &&
    new Date(item.started_at)
      .toLocaleDateString("en-CA", {
        timeZone: "Asia/Ho_Chi_Minh",
      }) === searchday
  );
  return matchSearch && matchDay;
});


// Chỉ tính các bài đã nộp vào thống kê
const submittedAttempts = allusertest.filter(
  (item) => item.status === "submitted"
);

const passingScore = Number(
  exams.find((exam) => Number(exam.id) === Number(selectedExam))
    ?.passing_score ?? 5
);

const isPassed = (item) => Number(item.score) >= passingScore;

// Nhãn kết quả của một lượt thi
const getResult = (item) => {
  if (item.status === "submitted") {
    return isPassed(item)
      ? { label: "Đạt", color: "success" }
      : { label: "Chưa đạt", color: "error" };
  }

  return item.status === "in_progress" &&
    new Date(item.expires_at) > new Date()
    ? { label: "Đang làm bài", color: "info" }
    : { label: "Chưa nộp bài", color: "default" };
};

const averageScore = submittedAttempts.length
  ? submittedAttempts.reduce((total, item) => total + Number(item.score), 0) /
    submittedAttempts.length
  : 0;

const maxScore = Math.max(
  0,
  ...submittedAttempts.map((item) => Number(item.score))
);

 const stats = [
    {
      title: "Lượt đã nộp bài",
      value: submittedAttempts.length,
      icon: <People />,
      color: "#1976d2",
      bg: "#e3f2fd",
    },
    {
      title: "Điểm trung bình",
      value: averageScore ? averageScore.toFixed(2) : 0,
      icon: <TrendingUp />,
      color: "#2e7d32",
      bg: "#e8f5e9",
    },
    {
      title: "Điểm cao nhất",
      value: Number(maxScore),
      icon: <EmojiEvents />,
      color: "#ed6c02",
      bg: "#fff3e0",
    },
    {
      title: "Số lượt đạt",
      value: submittedAttempts.filter(isPassed).length,
      icon: <Assignment />,
      color: "#7b1fa2",
      bg: "#f3e5f5",
    },
  ];

  return (
    <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
      {/* Tiêu đề */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Quản lý điểm thi
        </Typography>

        <Typography color="text.secondary" mt={0.5}>
          Theo dõi kết quả thi và điểm số của đoàn sinh
        </Typography>
      </Box>

      {/* Chọn đề thi */}
      <Card sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent>
          <Typography fontWeight={600} mb={1}>
            Chọn đề thi
          </Typography>

          <TextField
            select
            fullWidth
            value={selectedExam}
            onChange={(e) => setSelectedExam(Number(e.target.value))}
            size="small"
          >
            {exams.map((exam) => (
              <MenuItem key={exam.id} value={exam.id}>
                {exam.title}
              </MenuItem>
            ))}
          </TextField>
        </CardContent>
      </Card>

      {/* Thống kê */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {stats.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Card sx={{ borderRadius: 3, height: "100%" }}>
              <CardContent>
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      {stat.title}
                    </Typography>

                    <Typography variant="h4" fontWeight={700} mt={1}>
                      {stat.value}
                    </Typography>
                  </Box>

                  <Avatar
                    sx={{
                      bgcolor: stat.bg,
                      color: stat.color,
                      width: 48,
                      height: 48,
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Danh sách người thi */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            flexDirection={{ xs: "column", sm: "row" }}
            gap={2}
            mb={2}
          >
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Danh sách kết quả thi
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Chi tiết điểm số của từng đoàn sinh
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder="Tìm tên hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ width: { xs: "100%", sm: 260 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
             <TextField
              size="small"
              type="date"
              label="Ngày thi"
              value={searchday}
              onChange={(e) => setSearchday(e.target.value)}
              sx={{ width: { xs: "100%", sm: 200 } }}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>

          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ borderRadius: 2, overflowX: "auto" }}
          >
            <Table sx={{ minWidth: 850 }}>
              <TableHead sx={{ bgcolor: "#f5f7f9" }}>
                <TableRow>
                  <TableCell>STT</TableCell>
                  <TableCell>Đoàn sinh</TableCell>
                  <TableCell align="center">Số câu đúng</TableCell>
                  <TableCell align="center">Điểm</TableCell>
                  <TableCell align="center">Thời gian</TableCell>
                  <TableCell align="center">Ngày thi</TableCell>
                  <TableCell align="center">Kết quả</TableCell>
                  <TableCell align="center">Chi tiết</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredResults.map((item, index) => (
                  <TableRow key={item.id} hover>
                    <TableCell>{index + 1}</TableCell>

                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: "#00a86b" }}>
                          {(item.username || "?").charAt(0)}
                        </Avatar>

                        <Box>
                          <Typography fontWeight={600}>{item.username}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell align="center">
                      {item.correct_answers ?? "—"}
                    </TableCell>

                    <TableCell align="center">
                      <Typography
                        fontWeight={700}
                        color={
                          item.status !== "submitted"
                            ? "text.secondary"
                            : item.score >= 8
                            ? "success.main"
                            : isPassed(item)
                              ? "warning.main"
                              : "error.main"
                        }
                      >
                        {item.score ?? "—"}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">{item.submitted_at
                      ? diffIsoDates(item.started_at, item.submitted_at)?.text
                      : "—"}</TableCell>

                    <TableCell align="center">{formatDate(item.started_at)}</TableCell>

                    <TableCell align="center">
                      <Chip
                        {...getResult(item)}
                        size="small"
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Button
                        size="small"
                        startIcon={<Visibility />}
                        variant="outlined"
                        disabled={item.status !== "submitted"}
                        onClick={() => setViewingAttempt(item)}
                      >
                        Xem
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                { filteredResults.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      Không tìm thấy kết quả thi
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <AttemptDetailDialog
        attempt={viewingAttempt}
        onClose={() => setViewingAttempt(null)}
      />
    </Box>
  );
};

export default ExamResults;
