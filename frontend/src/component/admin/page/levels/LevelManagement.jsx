
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'

import {
  Add,
  Search,
  Edit,
  Delete,
  MenuBook,
  School,
  Refresh,
} from '@mui/icons-material'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const initialForm = {
  name: '',
  sector_id: '',
  slug: '',
  description: '',
  sort_order: 0,
}

export default function LevelManagement() {
  const [levels, setLevels] = useState([])
  const [sectors, setSectors] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState('')
  const [sectorFilter, setSectorFilter] = useState('all')

  const [openDialog, setOpenDialog] = useState(false)
  const [editingLevel, setEditingLevel] = useState(null)
  const [form, setForm] = useState(initialForm)

  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Tải danh sách ngành và bậc học
  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const [sectorResponse, levelResponse] = await Promise.all([
        fetch(`${API_URL}/api/sectors`),
        fetch(`${API_URL}/api/levels`),
      ])

      if (!sectorResponse.ok || !levelResponse.ok) {
        throw new Error('Không thể tải dữ liệu ngành học hoặc bậc học')
      }

      const [sectorResult, levelResult] = await Promise.all([
        sectorResponse.json(),
        levelResponse.json(),
      ])

      if (!sectorResult.success || !levelResult.success) {
        throw new Error('Dữ liệu trả về không hợp lệ')
      }

      setSectors(sectorResult.data || [])
      setLevels(levelResult.data || []) 
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Lọc danh sách bậc học
  const filteredLevels = useMemo(() => {
    return levels.filter((level) => {
      const keyword = search.toLowerCase().trim()

      const matchName =
        level.name?.toLowerCase().includes(keyword)

      const matchSector =
        sectorFilter === 'all' ||
        String(level.sector_id) === String(sectorFilter)

      return matchName && matchSector
    })
  }, [levels, search, sectorFilter])

  // Thống kê
  const totalLevels = levels.length
  const totalSectors = sectors.length

  const getSectorName = (sectorId) => {
    const sector = sectors.find(
      (item) => String(item.id) === String(sectorId)
    )

    return sector?.name || 'Chưa xác định ngành'
  }

  // Mở form thêm mới
  const handleOpenCreate = () => {
    setEditingLevel(null)
    setForm({
      ...initialForm,
      sector_id: sectors[0]?.id || '',
    })
    setFormError('')
    setOpenDialog(true)
  }

  // Mở form chỉnh sửa
  const handleOpenEdit = (level) => {
    setEditingLevel(level)

    setForm({
      name: level.name || '',
      sector_id: level.sector_id || '',
      slug: level.slug || '',
      description: level.description || '',
      sort_order: level.sort_order ?? 0,
    })

    setFormError('')
    setOpenDialog(true)
  }

  // Đóng form
  const handleCloseDialog = () => {
    if (saving) return

    setOpenDialog(false)
    setEditingLevel(null)
    setFormError('')
  }

  // Thay đổi dữ liệu form
  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: name === 'sort_order' ? Number(value) : value,
    }))
  }

  // Thêm hoặc cập nhật bậc học
  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setFormError('Vui lòng nhập tên bậc học')
      return
    }

    if (!form.sector_id) {
      setFormError('Vui lòng chọn ngành học')
      return
    }

    try {
      setSaving(true)
      setFormError('')

      const isEditing = Boolean(editingLevel)

      const url = isEditing
        ? `${API_URL}/api/levels/${editingLevel.id}`
        : `${API_URL}/api/levels`

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          sector_id: Number(form.sector_id),
          slug: form.slug.trim(),
          description: form.description.trim(),
          sort_order: Number(form.sort_order),
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Không thể lưu bậc học')
      }

      setOpenDialog(false)
      setEditingLevel(null)

      await fetchData()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Xóa bậc học
  const handleDelete = async (level) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa bậc học "${level.name}" không?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `${API_URL}/api/levels/${level.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Không thể xóa bậc học')
      }

      await fetchData()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Box sx={{ width: '100%' }}>
      {/* HEADER */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Quản lý bậc học
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Quản lý các bậc học thuộc từng ngành
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
          disabled={sectors.length === 0}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            py: 1.2,
          }}
        >
          Thêm bậc học
        </Button>
      </Stack>

      {/* THỐNG KÊ */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
          },
          gap: 2,
          mb: 3,
        }}
      >
        <StatCard
          title="Tổng số bậc học"
          value={totalLevels}
          icon={<MenuBook />}
          color="#1976D2"
          loading={loading}
        />

        <StatCard
          title="Tổng số ngành học"
          value={totalSectors}
          icon={<School />}
          color="#2E7D32"
          loading={loading}
        />
      </Box>

      {/* DANH SÁCH */}
      <Card
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={2}
            mb={3}
          >
            <Typography variant="h6" fontWeight={700}>
              Danh sách bậc học
            </Typography>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
            >
              <TextField
                size="small"
                placeholder="Tìm kiếm bậc học..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: { sm: 220 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                select
                size="small"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                sx={{ minWidth: 160 }}
              >
                <MenuItem value="all">Tất cả ngành</MenuItem>

                {sectors.map((sector) => (
                  <MenuItem key={sector.id} value={String(sector.id)}>
                    {sector.name}
                  </MenuItem>
                ))}
              </TextField>

              <Tooltip title="Tải lại danh sách">
                <IconButton onClick={fetchData}>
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
                <Button color="inherit" onClick={fetchData}>
                  Thử lại
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* EMPTY */}
          {!loading && !error && filteredLevels.length === 0 && (
            <Box textAlign="center" py={6}>
              <MenuBook
                sx={{
                  fontSize: 55,
                  color: 'text.disabled',
                  mb: 1,
                }}
              />

              <Typography fontWeight={600}>
                {search || sectorFilter !== 'all'
                  ? 'Không tìm thấy bậc học'
                  : 'Chưa có bậc học nào'}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                mt={1}
              >
                Hãy thêm bậc học đầu tiên của bạn
              </Typography>
            </Box>
          )}

          {/* LEVEL LIST */}
          {!loading && !error && filteredLevels.length > 0 && (
            <Stack spacing={2}>
              {filteredLevels.map((level) => (
                <LevelCard
                  key={level.id}
                  level={level}
                  sectorName={getSectorName(level.sector_id)}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                />
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* FORM THÊM / CHỈNH SỬA */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={700}>
          {editingLevel ? 'Chỉnh sửa bậc học' : 'Thêm bậc học mới'}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {formError && (
              <Alert severity="error">{formError}</Alert>
            )}

            <TextField
              select
              fullWidth
              label="Ngành học"
              name="sector_id"
              value={form.sector_id}
              onChange={handleChange}
              required
            >
              {sectors.map((sector) => (
                <MenuItem key={sector.id} value={sector.id}>
                  {sector.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              label="Tên bậc học"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ví dụ: Mở mắt"
              required
            />

            <TextField
              fullWidth
              label="Slug"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              placeholder="vi-du: mo-mat"
            />

            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Mô tả"
              name="description"
              value={form.description}
              onChange={handleChange}
            />

            <TextField
              fullWidth
              type="number"
              label="Thứ tự hiển thị"
              name="sort_order"
              value={form.sort_order}
              onChange={handleChange}
              inputProps={{ min: 0 }}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={handleCloseDialog}
            color="inherit"
            disabled={saving}
          >
            Hủy
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving
              ? 'Đang lưu...'
              : editingLevel
                ? 'Cập nhật'
                : 'Thêm bậc học'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

// COMPONENT THỐNG KÊ
function StatCard({ title, value, icon, color, loading }) {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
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
              {loading ? '...' : value}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: `${color}15`,
              color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

// COMPONENT HIỂN THỊ MỘT BẬC HỌC
function LevelCard({ level, sectorName, onEdit, onDelete }) {
  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 2,
        transition: '0.2s',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: 1,
        },
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
          >
            <Box>
              <Typography fontWeight={700}>
                {level.name}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                ID: {level.id}
              </Typography>
            </Box>

            <Chip
              size="small"
              label={sectorName}
              color="primary"
              variant="outlined"
            />
          </Stack>

          {level.description && (
            <Typography variant="body2" color="text.secondary">
              {level.description}
            </Typography>
          )}

          <Divider />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={1}
          >
            <Typography variant="caption" color="text.secondary">
              Slug: {level.slug || 'Chưa thiết lập'}
              {' · '}
              Thứ tự: {level.sort_order ?? 0}
            </Typography>

            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => onEdit(level)}
              >
                Chỉnh sửa
              </Button>

              <Button
                size="small"
                color="error"
                variant="outlined"
                startIcon={<Delete />}
                onClick={() => onDelete(level)}
              >
                Xóa
              </Button>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
