
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  MenuItem,
} from "@mui/material";

const EditUserDialog = ({ open, onClose, user, onSave }) => {
  const [formData, setFormData] = useState({
    username: "",
    full_name: "",
    email: "",
    status: "active",
    password: "",
    confirmPassword: "",
  });

  // Khi mở popup, lấy dữ liệu người dùng
  useEffect(() => {
    if (user && open) {
      setFormData({
        username: user.username || "",
        full_name: user.full_name || "",
        email: user.email || "",
        status: user.status || "active",
        password: "",
        confirmPassword: "",
      });
    }
  }, [user, open]);

  // Thay đổi dữ liệu form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Lưu thông tin người dùng
  const handleSave = async () => {
    if (!user?.id) {
      alert("Không tìm thấy ID người dùng!");
      return;
    }

    if (!formData.username.trim() || !formData.email.trim()) {
      alert("Vui lòng nhập tên người dùng và email!");
      return;
    }

    if (
      formData.password &&
      formData.password !== formData.confirmPassword
    ) {
      alert("Mật khẩu xác nhận không khớp!");
      return;
    }

    const updateData = {
      id: user.id,
      username: formData.username.trim(),
      full_name: formData.full_name.trim(),
      email: formData.email.trim(),
      status: formData.status,
      ...(formData.password && {
        password: formData.password,
      }),
    };

    await onSave(updateData);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: 3,
          p: 1,
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 700 }}>
        Chỉnh sửa thông tin người dùng
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Tên đăng nhập"
            name="username"
            value={formData.username}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Họ và tên"
            name="full_name"
            value={formData.full_name}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            select
            label="Trạng thái tài khoản"
            name="status"
            value={formData.status}
            onChange={handleChange}
            fullWidth
          >
            <MenuItem value="active">
              Active - Đang hoạt động
            </MenuItem>

            <MenuItem value="block">
              Block - Đã khóa
            </MenuItem>
          </TextField>

          <TextField
            label="Mật khẩu mới"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Để trống nếu không đổi mật khẩu"
            fullWidth
          />

          <TextField
            label="Xác nhận mật khẩu"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Nhập lại mật khẩu mới"
            fullWidth
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit" variant="outlined">
          Hủy
        </Button>

        <Button
          onClick={handleSave}
          variant="contained"
          sx={{
            bgcolor: "#00A856",
            "&:hover": { bgcolor: "#008f49" },
          }}
        >
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditUserDialog;
