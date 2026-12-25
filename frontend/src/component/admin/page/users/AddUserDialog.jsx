import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import { toast } from "react-toastify";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const emptyForm = { fullName: "", username: "", email: "", password: "" };

const fields = [
  { name: "fullName", label: "Họ và tên" },
  { name: "username", label: "Tên đăng nhập" },
  { name: "email", label: "Email", type: "email" },
  {
    name: "password",
    label: "Mật khẩu",
    type: "password",
    helperText: "Ít nhất 8 ký tự",
  },
];

export default function AddUserDialog({ open, onClose, onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleClose = () => {
    if (saving) return;

    setForm(emptyForm);
    setError("");
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể thêm người dùng");
      }

      toast.success("Thêm người dùng thành công!");
      setForm(emptyForm);
      onClose();
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>Thêm người dùng</DialogTitle>

        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}

            {fields.map((field) => (
              <TextField
                key={field.name}
                {...field}
                required
                fullWidth
                autoComplete="new-password"
                value={form[field.name]}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [field.name]: e.target.value }))
                }
              />
            ))}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={saving}>
            Hủy
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Đang lưu..." : "Thêm"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
