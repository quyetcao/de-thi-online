import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";

import { formatDate } from "../../../../utils/formatDate";

export default function UserDetailDialog({ user, onClose }) {
  const rows = user
    ? [
        ["Họ và tên", user.full_name],
        ["Tên đăng nhập", user.username],
        ["Email", user.email],
        ["Vai trò", user.role === "admin" ? "Quản trị viên" : "Người dùng"],
        ["Trạng thái", user.status === "active" ? "Hoạt động" : "Đã khóa"],
        ["Ngày tham gia", formatDate(user.created_at)],
      ]
    : [];

  return (
    <Dialog open={Boolean(user)} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>Thông tin người dùng</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={1.5}>
          {rows.map(([label, value]) => (
            <Stack key={label} direction="row" spacing={2}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ width: 120, flexShrink: 0 }}
              >
                {label}
              </Typography>

              <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                {value || "—"}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
}
