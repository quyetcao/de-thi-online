
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSectors } from "../../../redux/sectors/sectorThunk";

import {
  Box,
  Card,
  CardContent,
  Button,
  Typography,
  Stack,
  Chip,
  Grid,
} from "@mui/material";

import {
  School,
  ArrowForward,
} from "@mui/icons-material";

import { Link } from "react-router-dom";

export default function HeaderListDS() {
  const dispatch = useDispatch();

  const { items = [], loading, error } = useSelector(
    (state) => state.sectors
  );

  useEffect(() => {
    dispatch(fetchSectors());
  }, [dispatch]);

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", py: 5 }}>
        <Typography>Đang tải danh sách ngành học...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: "center", py: 5 }}>
        <Typography color="error">Lỗi: {error}</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "1300px",
        mx: "auto",
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 3, md: 4 },
        boxSizing: "border-box",
        fontFamily: "'Lexend', sans-serif",
      }}
    >
      {/* TIÊU ĐỀ */}
      <Box
        sx={{
          mb: 4,
          textAlign: "center",
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 900,
            color: "#245C49",
            fontSize: {
              xs: "24px",
              sm: "30px",
              md: "36px",
            },
            mb: 1,
             fontFamily: "'Lexend', sans-serif",
          }}
        >
          DANH SÁCH NGÀNH HỌC
        </Typography>

        <Typography
          sx={{
            color: "#777",
            fontSize: { xs: 13, sm: 15 },
            lineHeight: 1.7,
             fontFamily: "'Lexend', sans-serif",
          }}
        >
          Lựa chọn ngành học để khám phá các bậc học
          và tham gia thử thách kiến thức.
        </Typography>
      </Box>

      {/* DANH SÁCH NGÀNH HỌC */}
      {items.length === 0 ? (
        <Typography
          textAlign="center"
          color="text.secondary"
          py={4}
        >
          Chưa có ngành học.
        </Typography>
      ) : (
        <Grid
          container
          spacing={3}
          alignItems="stretch"
        >
          {items.map((sector, index) => (
            <Grid
              key={sector.id}
              size={{ xs: 12, sm: 6, md: 4 }}
              sx={{ display: "flex" }}
            >
              <Card
                elevation={0}
                sx={{
                  width: "100%",
                  minHeight: 320,
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 3,
                  border: "1px solid #DCE9E1",
                  background:
                    "linear-gradient(145deg, #FFFFFF, #F2F8F4)",
                  boxSizing: "border-box",
                  transition: "all 0.3s ease",

                  "&:hover": {
                    transform: "translateY(-6px)",
                    boxShadow:
                      "0 10px 25px rgba(36,92,73,0.12)",
                    borderColor: "#6AAB8C",
                  },
                }}
              >
                <CardContent
                  sx={{
                    p: 3,
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    "&:last-child": {
                      pb: 3,
                    },
                  }}
                >
                  {/* PHẦN ĐẦU CARD */}
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 3 }}
                  >
                    <Box
                      sx={{
                        width: 55,
                        height: 55,
                        flexShrink: 0,
                        borderRadius: 2,
                        bgcolor: "#DDEFE4",
                        color: "#245C49",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <School sx={{ fontSize: 32 }} />
                    </Box>

                    <Chip
                      label={`NGÀNH ${index + 1}`}
                      size="small"
                      sx={{
                        bgcolor: "#E6F2EA",
                        color: "#245C49",
                        fontWeight: 700,
                        borderRadius: 2,
                      }}
                    />
                  </Stack>

                  {/* TÊN NGÀNH */}
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 800,
                      color: "#245C49",
                      mb: 1,
                       fontFamily: "'Lexend', sans-serif",
                    }}
                  >
                    {sector.name}
                  </Typography>

                  {/* MÔ TẢ NGÀNH */}
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#666",
                      lineHeight: 1.8,
                      flexGrow: 1,
                      mb: 3,
                       fontFamily: "'Lexend', sans-serif",
                    }}
                  >
                    {sector.description ||
                      "Khám phá kiến thức và rèn luyện kỹ năng thông qua các bài thi."}
                  </Typography>

                  {/* ĐƯỜNG KẺ VÀ NÚT */}
                  <Box
                    sx={{
                      borderTop: "1px solid #DCE9E1",
                      pt: 2,
                      mt: "auto",
                    }}
                  >
                    <Button
                      fullWidth
                      variant="contained"
                      component={Link}
                      to={`/bac-hoc/${sector.id}`}
                      endIcon={<ArrowForward />}
                      sx={{
                        bgcolor: "#28664F",
                        color: "#fff",
                        borderRadius: 2,
                        py: 1.2,
                        fontWeight: 700,
                        fontSize: 14,
                        textTransform: "none",
                         fontFamily: "'Lexend', sans-serif",
                        boxShadow: "none",

                        "&:hover": {
                          bgcolor: "#194B39",
                          boxShadow:
                            "0 4px 12px rgba(36,92,73,0.2)",
                        },
                      }}
                    >
                      Khám phá bậc học
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
