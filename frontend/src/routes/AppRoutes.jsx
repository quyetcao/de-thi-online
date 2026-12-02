import { Routes, Route, Navigate } from "react-router-dom";

import HeaderListDS from "../component/page/listdsnganh/headerlistds";
import HeaderListBacHoc from "../component/page/bachoc/headerbachoc";
import HomePage from "../component/page/trangchu/pagehome";
import ListDeThiTheoBacHoc from "../component/page/dethi/listdsdethi";
import NotFound from "../component/page/notfound/notfound";
import Login from "../component/page/user/login";
import Register from "../component/page/user/register";
import Profile from "../component/page/user/Profile";

import ExamDetail from "../component/page/dethi/examDetail";
import ExamTaking from "../component/page/dethi/ExamTaking";

import { useAuth } from "../context/AuthContext";

// Admin components
import AdminLayout from "../component/admin/layout/AdminLayout";
import Dashboard from "../component/admin/dashboard/Dashboard";
import AdminSection from "../component/admin/AdminSection";
import ExamManagement from "../component/admin/page/exams/ExamManagement";
import LevelManagement from "../component/admin/page/levels/LevelManagement";
import UserManagement from "../component/admin/page/users/UserManagement";
import QuestionManagement from "../component/admin/page/exams/questions/QuestionManagement";
import CreateExam from "../component/admin/page/exams/CreateExam";
import EditExam from "../component/admin/page/exams/EditExam";
import WelcomePage from "../component/page/trangchu/hethongthionline";

// Kiểm tra đăng nhập
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Kiểm tra quyền Admin
function AdminRoute({ children }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* ================= TRANG NGƯỜI DÙNG ================= */}

      <Route path="/" element={<HomePage />} />
      <Route path="/nganh-hoc" element={<HeaderListDS />} />
      <Route path="/gioi-thieu-thionline" element={<WelcomePage />} />

      <Route path="/bac-hoc/:sectorId" element={<HeaderListBacHoc />} />

      <Route
        path="/danh-sach-dt/:levelId"
        element={
          <ProtectedRoute>
            <ListDeThiTheoBacHoc />
          </ProtectedRoute>
        }
      />

      <Route
        path="/de-thi/:id"
        element={
          <ProtectedRoute>
            <ExamDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/lam-bai/:attemptId"
        element={
          <ProtectedRoute>
            <ExamTaking />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ho-so"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================= KHU VỰC QUẢN TRỊ ================= */}

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        {/* Dashboard */}
        <Route index element={<Dashboard />} />

        {/* Quản lý chung */}
        <Route
          path="general"
          element={
            <AdminSection
              title="Quản lý chung"
              description="Cấu hình hệ thống DETHIONLINE"
            />
          }
        />

        {/* Quản lý banner */}
        <Route
          path="banners"
          element={
            <AdminSection
              title="Quản lý banner"
              description="Quản lý hình ảnh và banner trang chủ"
            />
          }
        />

        {/* Quản lý người dùng */}
        <Route path="users" element={<UserManagement />} />

        {/* Quản lý bài viết */}
        <Route
          path="posts"
          element={
            <AdminSection
              title="Quản lý bài viết"
              description="Quản lý nội dung và tin tức website"
            />
          }
        />

        {/* Quản lý ngành học */}
        <Route
          path="sectors"
          element={
            <AdminSection
              title="Quản lý ngành học"
              description="Quản lý các ngành Oanh, Thiếu, Thanh"
            />
          }
        />

        {/* Quản lý bậc học */}
        <Route path="levels" element={<LevelManagement />} />

        {/* Quản lý đề thi */}
        <Route path="exams" element={<ExamManagement />} />
        <Route
          path="/admin/exams/:examId/questions"
          element={<QuestionManagement />}
        />

        {/* Tạo đề thi */}
        <Route path="/admin/exams/create" element={<CreateExam />} />
        {/* Chỉnh sửa đề thi */}
        <Route path="/admin/exams/edit/:id" element={<EditExam />} />

        {/* Quản lý câu hỏi */}
        <Route
          path="exams/:examId/questions"
          element={
            <AdminSection
              title="Quản lý câu hỏi"
              description="Quản lý ngân hàng câu hỏi của đề thi"
            />
          }
        />

        {/* Quản lý điểm */}
        <Route
          path="scores"
          element={
            <AdminSection
              title="Quản lý điểm"
              description="Quản lý điểm thi và lịch sử làm bài"
            />
          }
        />
      </Route>

      {/* ================= TRANG KHÔNG TÌM THẤY ================= */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
