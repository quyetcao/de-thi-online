import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Grid,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  MenuItem,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Button,
} from "@mui/material";

import {
  People,
  PersonAdd,
  CheckCircle,
  Block,
  Search,
  Edit,
  Delete,
  Visibility,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteUser,
  fetchAllUser,
  updateUser,
} from "../../../../redux/user/userThunk";
import { toast } from "react-toastify";
import EditUserDialog from "./EditUserDialog";
import AddUserDialog from "./AddUserDialog";
import UserDetailDialog from "./UserDetailDialog";
import { formatDate } from "../../../../utils/formatDate";

export default function UserManagement() {
  const dispatch = useDispatch();
  const [userid, setuserid] = useState();

  // 2. Lấy danh sách và trạng thái từ Redux
  const { items = [], error } = useSelector((state) => state.listUser);

  useEffect(() => {
    dispatch(fetchAllUser());
  }, [dispatch, userid]);

  // Tìm kiếm và lọc
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openAdd, setOpenAdd] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);

  const filteredUsers = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return items.filter((user) => {
      const matchSearch = [user.full_name, user.username, user.email].some(
        (value) => value?.toLowerCase().includes(keyword),
      );
      const matchRole = roleFilter === "all" || user.role === roleFilter;
      const matchStatus =
        statusFilter === "all" ||
        (user.status === "active") === (statusFilter === "active");

      return matchSearch && matchRole && matchStatus;
    });
  }, [items, search, roleFilter, statusFilter]);

  const totalUsers = items.length;

  const activeUsers = items.filter((user) => user.status === "active").length;

  const lockedUsers = items.filter((user) => user.status !== "active").length;

  const adminUsers = items.filter((user) => user.role === "admin").length;

  const statistics = [
    {
      title: "Tổng người dùng",
      value: totalUsers.toLocaleString("vi-VN"),
      icon: <People />,
      color: "#1976d2",
      bgColor: "#e3f2fd",
    },
    {
      title: "Đang hoạt động",
      value: activeUsers.toLocaleString("vi-VN"),
      icon: <CheckCircle />,
      color: "#2e7d32",
      bgColor: "#e8f5e9",
    },
    {
      title: "Đã khóa",
      value: lockedUsers.toLocaleString("vi-VN"),
      icon: <Block />,
      color: "#d32f2f",
      bgColor: "#ffebee",
    },
    {
      title: "Quản trị viên",
      value: adminUsers.toLocaleString("vi-VN"),
      icon: <PersonAdd />,
      color: "#ed6c02",
      bgColor: "#fff3e0",
    },
  ];

  const handleDelete = async (userId) => {
    if (!window.confirm("Bạn có chắc muốn xóa người dùng này không?")) return;

    const result = await dispatch(deleteUser(userId));

    if (deleteUser.fulfilled.match(result)) {
      toast.success("Xóa người dùng thành công!");
      setuserid(userId);
    } else {
      toast.error(result.payload || "Xóa người dùng thất bại!");
    }
  };

  const [openEdit, setOpenEdit] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const handleEdit = (user) => {
    setSelectedUser(user);
    setOpenEdit(true);
  };
  //update user
  // CẬP NHẬT NGƯỜI DÙNG
  const handleUpdateUser = async (data) => {
    try {
      // Gọi API cập nhật người dùng
      await dispatch(updateUser(data)).unwrap();

      // Đóng popup
      setOpenEdit(false);

      // Tải lại danh sách người dùng
      await dispatch(fetchAllUser()).unwrap();

      toast.success("Cập nhật người dùng thành công!");
    } catch (error) {
      console.error("Lỗi cập nhật người dùng:", error);

      toast.error(error || "Cập nhật người dùng thất bại!");
    }
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      {/* TIÊU ĐỀ */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Quản lý người dùng
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Quản lý tài khoản và thông tin người dùng trong hệ thống
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<PersonAdd />}
          onClick={() => setOpenAdd(true)}
          sx={{
            textTransform: "none",
            borderRadius: 2,
            px: 2.5,
            py: 1,
          }}
        >
          Thêm người dùng
        </Button>
      </Stack>

      {/* THỐNG KÊ */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {statistics.map((item) => (
          <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={item.title}>
            <Card
              elevation={0}
              sx={{
                height: "100%",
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
                      {item.title}
                    </Typography>

                    <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
                      {item.value}
                    </Typography>
                  </Box>

                  <Avatar
                    sx={{
                      width: 50,
                      height: 50,
                      bgcolor: item.bgColor,
                      color: item.color,
                    }}
                  >
                    {item.icon}
                  </Avatar>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* DANH SÁCH NGƯỜI DÙNG */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        {/* THANH TÌM KIẾM VÀ LỌC */}
        <Box sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
          >
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Danh sách người dùng
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Danh sách tài khoản trong hệ thống
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ width: { xs: "100%", md: "auto" } }}
            >
              <TextField
                size="small"
                placeholder="Tìm kiếm người dùng..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: { sm: 230 } }}
              />

              <TextField
                select
                size="small"
                label="Vai trò"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="admin">Quản trị viên</MenuItem>
                <MenuItem value="user">Người dùng</MenuItem>
              </TextField>

              <TextField
                select
                size="small"
                label="Trạng thái"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="active">Hoạt động</MenuItem>
                <MenuItem value="blocked">Đã khóa</MenuItem>
              </TextField>
            </Stack>
          </Stack>
        </Box>

        {/* BẢNG NGƯỜI DÙNG */}
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 850 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 700 }}>Người dùng</TableCell>

                <TableCell sx={{ fontWeight: 700 }}>Vai trò</TableCell>

                <TableCell sx={{ fontWeight: 700 }}>Ngày tham gia</TableCell>

                <TableCell sx={{ fontWeight: 700 }}>Trạng thái</TableCell>

                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  Thao tác
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    {error || "Không tìm thấy người dùng phù hợp"}
                  </TableCell>
                </TableRow>
              )}

              {filteredUsers.map((user) => (
                <TableRow
                  key={user.id}
                  hover
                  sx={{
                    "&:last-child td": {
                      borderBottom: 0,
                    },
                  }}
                >
                  {/* THÔNG TIN NGƯỜI DÙNG */}
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar
                        sx={{
                          bgcolor: "primary.light",
                          color: "primary.dark",
                          fontWeight: 700,
                        }}
                      >
                        {(user.full_name || user.username || "?").charAt(0)}
                      </Avatar>

                      <Box>
                        <Typography fontWeight={600}>
                          {user.full_name}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          {user.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>

                  {/* VAI TRÒ */}
                  <TableCell>
                    {user.role === "admin" ? (
                      <Chip
                        label="Quản trị viên"
                        color="primary"
                        size="small"
                      />
                    ) : (
                      <Chip
                        label="Người dùng"
                        variant="outlined"
                        size="small"
                      />
                    )}
                  </TableCell>

                  {/* NGÀY THAM GIA */}
                  <TableCell>{formatDate(user.created_at)}</TableCell>

                  {/* TRẠNG THÁI */}
                  <TableCell>
                    {user.status === "active" ? (
                      <Chip
                        label="Hoạt động"
                        color="success"
                        size="small"
                        variant="outlined"
                        icon={<CheckCircle />}
                      />
                    ) : (
                      <Chip
                        label="Đã khóa"
                        color="error"
                        size="small"
                        variant="outlined"
                        icon={<Block />}
                      />
                    )}
                  </TableCell>

                  {/* THAO TÁC - CHỈ HIỂN THỊ ICON */}
                  <TableCell align="center">
                    <Stack
                      direction="row"
                      justifyContent="center"
                      spacing={0.5}
                    >
                      <Tooltip title="Xem chi tiết">
                        <IconButton
                          color="info"
                          size="small"
                          onClick={() => setViewingUser(user)}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Chỉnh sửa">
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => handleEdit(user)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {user.role === "admin" ? (
                        <p></p>
                      ) : (
                        <Tooltip title="Xóa">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => {
                              handleDelete(user.id);
                            }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* CHÂN BẢNG */}
        <Box
          sx={{
            px: 2.5,
            py: 2,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Đang hiển thị {filteredUsers.length}/{totalUsers} người dùng
          </Typography>
        </Box>
      </Paper>
      <AddUserDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onCreated={() => dispatch(fetchAllUser())}
      />
      <UserDetailDialog
        user={viewingUser}
        onClose={() => setViewingUser(null)}
      />
      <EditUserDialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        user={selectedUser}
        onSave={handleUpdateUser}
      />
    </Box>
  );
}
