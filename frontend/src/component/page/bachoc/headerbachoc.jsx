
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";

import { fetchLevels } from "../../../redux/levels/levelThunk";

import {
  Box,
  Button,
  Typography,
  CircularProgress,
} from "@mui/material";

import {
  School,
  ArrowForward,
  AutoStories,
} from "@mui/icons-material";

export default function HeaderListBacHoc() {
  const { sectorId } = useParams();
  const dispatch = useDispatch();

  const { items = [], loading, error } = useSelector(
    (state) => state.levels
  );

  useEffect(() => {
    const id = Number(sectorId);

    if (Number.isInteger(id) && id > 0) {
      dispatch(fetchLevels(id));
    }
  }, [dispatch, sectorId]);

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", py: 8 }}>
        <CircularProgress sx={{ color: "#28664F" }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" textAlign="center" py={5}>
        Lỗi: {error}
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        maxWidth: 1200,
        width: "100%",
        mx: "auto",
        px: { xs: 2, md: 4 },
        py: 5,
        boxSizing: "border-box",
        fontFamily: "'Lexend', sans-serif",
      }}
    >
      {/* TIÊU ĐỀ */}
      <Box sx={{ textAlign: "center", mb: 7 }}>
        <AutoStories
          sx={{
            fontSize: 42,
            color: "#438365",
            mb: 1,
          }}
        />

        <Typography
          sx={{
            fontSize: { xs: 25, md: 36 },
            fontWeight: 900,
            color: "#245C49",
            mb: 1,
            fontFamily: "'Lexend', sans-serif",
          }}
        >
          HÀNH TRÌNH HỌC TẬP
        </Typography>

        <Typography color="text.secondary">
          Mỗi bậc học là một chặng đường mới.
          Hãy tiếp tục hành trình khám phá tri thức của bạn.
        </Typography>
      </Box>

      {/* LỘ TRÌNH */}
      {items.length === 0 ? (
        <Typography textAlign="center" py={5}>
          Chưa có bậc học thuộc ngành này.
        </Typography>
      ) : (
        <Box
          sx={{
            position: "relative",
            maxWidth: 950,
            mx: "auto",

            // Đường nối dọc trên mobile
            "&::before": {
              content: '""',
              position: "absolute",
              left: { xs: 23, md: "50%" },
              top: 35,
              bottom: 35,
              width: "3px",
              bgcolor: "#C9DFD0",
              transform: { xs: "none", md: "translateX(-50%)" },
              borderRadius: 5,
            },
          }}
        >
          {items.map((level, index) => {
            const isLeft = index % 2 === 0;

            return (
              <Box
                key={level.id}
                sx={{
                  position: "relative",
                  display: "flex",
                  justifyContent: {
                    xs: "flex-start",
                    md: isLeft ? "flex-start" : "flex-end",
                  },
                  mb: 6,
                  pl: { xs: 7, md: 0 },
                  minHeight: 175,
                }}
              >
                {/* ĐIỂM MỐC TRÊN TIMELINE */}
                <Box
                  sx={{
                    position: "absolute",
                    left: { xs: 8, md: "50%" },
                    top: 25,
                    transform: {
                      xs: "none",
                      md: "translateX(-50%)",
                    },
                    zIndex: 2,
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    bgcolor: "#28664F",
                    border: "5px solid #E4F0E8",
                    boxSizing: "content-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <School sx={{ fontSize: 19 }} />
                </Box>

                {/* NỘI DUNG BẬC HỌC */}
                <Box
                  sx={{
                    width: {
                      xs: "100%",
                      md: "43%",
                    },
                    bgcolor: "#fff",
                    borderRadius: 3,
                    overflow: "hidden",
                    border: "1px solid #DCE9E1",
                    boxShadow: "0 5px 20px rgba(36,92,73,0.07)",
                    transition: "0.3s",

                    "&:hover": {
                      transform: {
                        xs: "translateX(3px)",
                        md: "translateY(-5px)",
                      },
                      boxShadow: "0 10px 25px rgba(36,92,73,0.13)",
                    },
                  }}
                >
                  {/* ĐẦU BOX */}
                  <Box
                    sx={{
                      bgcolor: "#28664F",
                      px: 2.5,
                      py: 1.5,
                      color: "#fff",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: 1,
                        fontFamily: "'Lexend', sans-serif",
                      }}
                    >
                      CHẶNG {String(index + 1).padStart(2, "0")}
                    </Typography>

                    <Typography sx={{ fontSize: 12,fontFamily: "'Lexend', sans-serif",}}>
                      BẬC HỌC
                    </Typography>
                  </Box>

                  {/* THÂN BOX */}
                  <Box sx={{ p: 3 }}>
                    <Typography
                      sx={{
                        fontSize: 21,
                        fontWeight: 800,
                        color: "#245C49",
                        mb: 1,
                        fontFamily: "'Lexend', sans-serif",
                      }}
                    >
                      {level.name}
                    </Typography>

                    <Typography
                      sx={{
                        color: "#777",
                        fontSize: 14,
                        lineHeight: 1.8,
                        minHeight: 50,
                        mb: 2.5,
                        fontFamily: "'Lexend', sans-serif",
                      }}
                    >
                      {level.description ||
                        "Tiếp tục rèn luyện kiến thức và khám phá những thử thách mới."}
                    </Typography>

                    <Button
                      component={Link}
                      to={`/danh-sach-dt/${level.id}`}
                      endIcon={<ArrowForward />}
                      sx={{
                        color: "#28664F",
                        fontFamily: "'Lexend', sans-serif",
                        bgcolor: "#EAF3ED",
                        fontWeight: 800,
                        textTransform: "none",
                        borderRadius: 2,
                        px: 2,
                        py: 1,

                        "&:hover": {
                          bgcolor: "#28664F",
                          color: "#fff",
                        },
                      }}
                    >
                      Khám phá đề thi
                    </Button>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {/* KẾT THÚC HÀNH TRÌNH */}
      {items.length > 0 && (
        <Box
          sx={{
            textAlign: "center",
            mt: 3,
            color: "#438365",
          }}
        >
          <Typography fontWeight={800} fontSize={14}>
            ✦ TIẾP TỤC HÀNH TRÌNH TRI THỨC ✦
          </Typography>
        </Box>
      )}
    </Box>
  );
}
