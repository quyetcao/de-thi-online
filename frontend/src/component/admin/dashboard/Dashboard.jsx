
import { useEffect, useState } from 'react'

import {
  Alert,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
} from '@mui/material'

import {
  People,
  School,
  Assignment,
  BarChart,
} from '@mui/icons-material'

import { adminGet } from '../../../services/adminApi'

const statistics = [
  {
    title: 'Tổng người dùng',
    key: 'users',
    icon: <People />,
    color: '#3b82f6',
  },
  {
    title: 'Ngành học',
    key: 'sectors',
    icon: <School />,
    color: '#10b981',
  },
  {
    title: 'Tổng đề thi',
    key: 'exams',
    icon: <Assignment />,
    color: '#f59e0b',
  },
  {
    title: 'Lượt làm bài',
    key: 'submitted_attempts',
    icon: <BarChart />,
    color: '#8b5cf6',
  },
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [users, sectors, exams] = await Promise.all([
          adminGet('/api/listuser'),
          adminGet('/api/sectors'),
          adminGet('/api/admin/exams'),
        ])

        const attempts = await Promise.all(
          exams.map((exam) =>
            adminGet(`/api/exam-attempts/${exam.id}/management`)
          )
        )

        setStats({
          users: users.length,
          sectors: sectors.length,
          exams: exams.length,
          submitted_attempts: attempts
            .flat()
            .filter((item) => item.status === 'submitted').length,
        })
      } catch (err) {
        setError(err.message)
      }
    }

    loadStats()
  }, [])

  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      {/* TIÊU ĐỀ */}
      <Box sx={{ mb: { xs: 2, sm: 3 } }}>
        <Typography
          variant="h5"
          fontWeight={800}
          sx={{
            fontSize: {
              xs: '1.25rem',
              sm: '1.5rem',
            },
          }}
        >
          Dashboard
        </Typography>

        <Typography
          color="text.secondary"
          sx={{
            mt: 0.5,
            fontFamily:'"Oswald" , sans-serif',
            fontSize: {
              xs: 12,
              sm: 14,
            },
          }}
        >
          Tổng quan hoạt động hệ thống QUẢN LÝ WEB GĐPT MỸ LỢI
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* THỐNG KÊ */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }}>
        {statistics.map((item, index) => (
          <Grid
            key={index}
            size={{
              xs: 12,
              sm: 6,
              md: 6,
              lg: 3,
            }}
          >
            <Card
              sx={{
                height: '100%',
                borderRadius: { xs: 2, sm: 3 },
                boxShadow: '0 2px 12px #00000008',
                border: '1px solid #f0f0f0',
                transition: '0.2s',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 5px 18px #00000012',
                },
              }}
            >
              <CardContent
                sx={{
                  p: { xs: 2, sm: 2.5 },
                  '&:last-child': {
                    pb: { xs: 2, sm: 2.5 },
                  },
                }}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  gap={1}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      color="text.secondary"
                      sx={{
                        fontSize: {
                          xs: 12,
                          sm: 13,
                          md: 14,
                        },
                      }}
                    >
                      {item.title}
                    </Typography>

                    <Typography
                      fontWeight={800}
                      mt={1}
                      sx={{
                        fontSize: {
                          xs: '1.6rem',
                          sm: '1.8rem',
                          md: '2rem',
                        },
                      }}
                    >
                      {stats
                        ? Number(stats[item.key]).toLocaleString('vi-VN')
                        : '—'}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      bgcolor: `${item.color}18`,
                      color: item.color,
                      p: {
                        xs: 1.2,
                        sm: 1.5,
                      },
                      borderRadius: 2,
                      display: 'flex',
                      flexShrink: 0,
                      '& svg': {
                        fontSize: {
                          xs: 24,
                          sm: 28,
                        },
                      },
                    }}
                  >
                    {item.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* THÔNG TIN CHÀO MỪNG */}
      <Card
        sx={{
          mt: { xs: 2, sm: 3 },
          borderRadius: { xs: 2, sm: 3 },
          boxShadow: '0 2px 12px #00000008',
        }}
      >
        <CardContent
          sx={{
            p: { xs: 2, sm: 3 },
            '&:last-child': {
              pb: { xs: 2, sm: 3 },
            },
          }}
        >
          <Typography
            fontWeight={700}
            sx={{
              fontSize: {
                xs: 15,
                sm: 17,
              },
              mb: 1,
            }}
          >
            Chào mừng đến với hệ thống quản trị
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              fontSize: {
                xs: 13,
                sm: 14,
              },
              lineHeight: 1.8,
            }}
          >
            Tại đây, quản trị viên có thể quản lý người dùng,
            ngành học, bậc học, đề thi, bài viết và kết quả thi.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
