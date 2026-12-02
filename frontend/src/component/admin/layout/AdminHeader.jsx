
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Avatar,
  useTheme,
  useMediaQuery,
  IconButton,
} from '@mui/material'
import {
  Menu as MenuIcon,
} from '@mui/icons-material'
import { useAuth } from '../../../context/AuthContext'
import { useState } from 'react'
import AdminSidebar from './AdminSidebar'

export default function AdminHeader() {
  const { user } = useAuth()
    const [open, setOpen] = useState(false)

  const theme = useTheme()

  // Màn hình từ 1200px trở lên là máy tính
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'))

  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: '#ffffff',
        color: '#1e293b',
        borderBottom: '1px solid #e5e7eb',
      }}
    >
        {!isDesktop && (
        <IconButton
          onClick={handleOpen}
          sx={{
            bgcolor: '#3659C9',
            color: '#fff',
            borderRadius: 2,
            width: 44,
            height: 44,
            boxShadow: '0 3px 10px #00000020',
            '&:hover': {
              bgcolor: '#2847aa',
            },
          }}
        >
          <MenuIcon />
        </IconButton>
      )}

      <Toolbar sx={{ justifyContent: 'space-between'}}>
        <Box>
          <Typography fontWeight={700} fontFamily={'"Oswald" , sans-serif'}>
            Hệ thống quản trị
          </Typography>
          <Typography variant="caption" color="text.secondary" fontFamily={'"Oswald" , sans-serif'}>
            Quản lý và vận hành WEB GĐPT MỸ LỢI
          </Typography>
        </Box>

        <Box display="flex" alignItems="center" gap={1.5}>
          <Box textAlign="right">
            <Typography fontSize={14} fontWeight={700}>
              {user?.full_name || user?.name || 'Quản trị viên'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Administrator
            </Typography>
          </Box>

          <Avatar sx={{ bgcolor: '#3659C9' }}>
            AD
          </Avatar>
        </Box>
      </Toolbar>
       <AdminSidebar open={open} setOpen={setOpen} ></AdminSidebar>
    </AppBar>
  )
}
