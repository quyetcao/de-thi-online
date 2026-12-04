
import { useNavigate } from "react-router-dom";

import {
  Box,
  Container,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  Stack,
  Chip,
  Avatar,
  Divider,
} from "@mui/material";

import {
  School,
  MenuBook,
  Quiz,
  EmojiEvents,
  ArrowForward,
  AutoStories,
  AccessTime,
  CheckCircle,
  VolunteerActivism,
  SelfImprovement,
  Spa,
  Star,
} from "@mui/icons-material";

const sectors = [
  {
    name: "Ngành Oanh",
    subtitle: "Ươm mầm lý tưởng",
    description: "Dành cho các em đoàn sinh ngành Oanh, bắt đầu hành trình tu học và rèn luyện.",
    icon: <Spa />,
    color: "#20f70d",
    light: "#FFF7E8",
    levels: ["Mở mắt", "Cánh mềm", "Chân cứng", "Tung bay"],
  },
  {
    name: "Ngành Thiếu",
    subtitle: "Rèn luyện và trưởng thành",
    description: "Củng cố kiến thức Phật pháp, kỹ năng sinh hoạt và tinh thần tập thể.",
    icon: <School />,
    color: "#154af8",
    light: "#EAF6EF",
    levels: ["Hướng thiện", "Sơ thiện", "Trung thiện", "Chánh thiện"],
  },
  {
    name: "Ngành Thanh",
    subtitle: "Tu học và phụng sự",
    description: "Phát triển nhận thức, tinh thần trách nhiệm và lý tưởng phụng sự.",
    icon: <SelfImprovement />,
    color: "#704712",
    light: "#EAF3FA",
    levels: ["Hòa", "Trực"],
  },
];

const features = [
  {
    icon: <MenuBook />,
    title: "Kho kiến thức phong phú",
    desc: "Nội dung tu học được hệ thống theo từng ngành và bậc học.",
    color: "#21875B",
  },
  {
    icon: <Quiz />,
    title: "Bộ đề thi đa dạng",
    desc: "Nhiều bộ câu hỏi giúp ôn tập và kiểm tra kiến thức.",
    color: "#D69A32",
  },
  {
    icon: <AccessTime />,
    title: "Thi trực tuyến tiện lợi",
    desc: "Làm bài mọi lúc, mọi nơi trên máy tính và điện thoại.",
    color: "#3976A8",
  },
  {
    icon: <EmojiEvents />,
    title: "Theo dõi kết quả",
    desc: "Lưu lại lịch sử thi và theo dõi quá trình tiến bộ.",
    color: "#9865B5",
  },
];

export default function WelcomePage() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/nganh-hoc");
  };

  /// lấy danh sách đề thi 
  

  return (
    <Box sx={{ bgcolor: "#F7FAF7", minHeight: "100vh" }}>

      {/* ================= HERO BANNER ================= */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          fontFamily: "'Lexend', sans-serif",
          background:
            "linear-gradient(120deg, #064E38 0%, #087A50 55%, #159B69 100%)",
          color: "#fff",
          py: { xs: 7, md: 11 },
        }}
      >
        {/* Họa tiết trang trí */}
        <Box
          sx={{
            position: "absolute",
            width: 350,
            height: 350,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.13)",
            top: -140,
            right: -70,
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 250,
            height: 250,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.13)",
            bottom: -130,
            left: -80,
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Grid container spacing={5} alignItems="center">

            <Grid item xs={12} md={7}>
              <Chip
                icon={<VolunteerActivism sx={{ color: "#F7D98B !important",fontFamily: "'Lexend', sans-serif",}} />}
                label="HỆ THỐNG HỌC TẬP VÀ THI TRỰC TUYẾN"
                sx={{
                  bgcolor: "rgba(255,255,255,0.13)",
                  color: "#FFE7A7",
                  fontWeight: 700,
                  mb: 3,
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              />

              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: 30, sm: 40, md: 50 },
                  lineHeight: 1.25,
                  mb: 2,
                  fontFamily: "'Lexend', sans-serif",
                }}
              >
                Chào mừng đến với
                <Box component="span" sx={{ display: "block", color: "#F7D98B",fontFamily: "'Lexend', sans-serif", }}>
                  Hệ thống thi trực tuyến Phật pháp
                </Box>
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 15, md: 17 },
                  color: "rgba(255,255,255,0.85)",
                  lineHeight: 1.9,
                  maxWidth: 650,
                  mb: 4,
                  fontFamily: "'Lexend', sans-serif",
                }}
              >
                Nơi kết nối tri thức Phật pháp, đồng hành cùng đoàn sinh
                trên hành trình tu học, rèn luyện và trưởng dưỡng lý tưởng.
                Khám phá các ngành học, bậc học và kho đề thi phong phú
                được xây dựng dành riêng cho chương trình tu học Gia đình Phật tử.
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
              >
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleStart}
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: "#F5D58B",
                    color: "#155A3C",
                    fontWeight: 800,
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontFamily: "'Lexend', sans-serif",
                    "&:hover": { bgcolor: "#FFE5A9" },
                  }}
                >
                 Vào hệ thống thi
                </Button>

                <Button
                  variant="outlined"
                  size="large"
                  onClick={() =>
                    document.getElementById("gioi-thieu")?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                  sx={{
                    color: "#fff",
                    borderColor: "rgba(255,255,255,0.7)",
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    "&:hover": {
                      borderColor: "#fff",
                      bgcolor: "rgba(255,255,255,0.1)",
                    },
                  }}
                >
                  Khám phá hệ thống
                </Button>
              </Stack>
            </Grid>

            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  minHeight: { xs: 250, md: 350 },
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <Box
                  sx={{
                    width: { xs: 220, md: 310 },
                    height: { xs: 220, md: 310 },
                    borderRadius: "50%",
                    border: "2px solid rgba(255,255,255,0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.07)",
                    boxShadow: "0 0 80px rgba(255,255,255,0.1)",
                  }}
                >
                  <Box sx={{ textAlign: "center" }}>
                    <Spa sx={{ fontSize: { xs: 100, md: 145 }, color: "#F7D98B" }} />
                    <Typography
                      sx={{
                        fontWeight: 800,
                        color: "#FFE6A5",
                        letterSpacing: 3,
                        fontFamily: "'Lexend', sans-serif",
                      }}
                    >
                      TINH TẤN TU HỌC
                    </Typography>
                  </Box>
                </Box>

                <Avatar
                  sx={{
                    position: "absolute",
                    top: 20,
                    right: 20,
                    bgcolor: "#F7D98B",
                    color: "#155A3C",
                    width: 55,
                    height: 55,
                  }}
                >
                  <Star />
                </Avatar>
              </Box>
            </Grid>

          </Grid>
        </Container>
      </Box>

      {/* ================= GIỚI THIỆU ================= */}
      <Container maxWidth="lg" id="gioi-thieu" sx={{ py: { xs: 6, md: 9 } }}>
        <Box textAlign="center" mb={5}>
          <Chip
            label="KHÁM PHÁ CHƯƠNG TRÌNH TU HỌC"
            sx={{
              bgcolor: "#E5F3EA",
              color: "#147348",
              fontWeight: 800,
              fontFamily: "'Lexend', sans-serif",
              mb: 2,
            }}
          />

          <Typography
            sx={{
              fontWeight: 800,
              color: "#175E40",
              fontSize: { xs: 25, md: 34 },
              mb: 1.5,
              fontFamily: "'Lexend', sans-serif",
            }}
          >
            Các ngành học trong Gia đình Phật tử
          </Typography>

          <Typography color="text.secondary" maxWidth={650} mx="auto">
            Lựa chọn ngành học phù hợp để khám phá chương trình tu học,
            các bậc học và bộ đề kiểm tra kiến thức.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {sectors.map((sector, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 4,
                  border: "1px solid #E6EDE7",
                  overflow: "hidden",
                  transition: "0.3s",
                  "&:hover": {
                    transform: "translateY(-7px)",
                    boxShadow: "0 15px 35px rgba(0,0,0,0.09)",
                  },
                }}
              >
                <Box
                  sx={{
                    height: 9,
                    bgcolor: sector.color,
                  }}
                />

                <CardContent sx={{ p: 3 }}>
                  <Avatar
                    sx={{
                      width: 65,
                      height: 65,
                      bgcolor: sector.light,
                      color: sector.color,
                      mb: 2,
                    }}
                  >
                    {sector.icon}
                  </Avatar>

                  <Typography
                    fontWeight={800}
                    fontSize={23}
                    color="#234D39"
                    mb={0.5}
                  >
                    {sector.name}
                  </Typography>

                  <Typography
                    fontWeight={700}
                    color={sector.color}
                    mb={1.5}
                  >
                    {sector.subtitle}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={14}
                    lineHeight={1.8}
                    minHeight={75}
                  >
                    {sector.description}
                  </Typography>

                  <Divider sx={{ my: 2 }} />

                  <Typography fontWeight={800} fontSize={14} mb={1.5}>
                    Các bậc học
                  </Typography>

                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {sector.levels.map((level) => (
                      <Chip
                        key={level}
                        label={level}
                        size="small"
                        sx={{
                          bgcolor: sector.light,
                          color: sector.color,
                          fontWeight: 600,
                        }}
                      />
                    ))}
                  </Stack>

                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={handleStart}
                    endIcon={<ArrowForward />}
                    sx={{
                      mt: 3,
                      py: 1.2,
                      borderRadius: 2.5,
                      color: sector.color,
                      borderColor: sector.color,
                      fontFamily: "'Lexend', sans-serif",
                      fontWeight: 800,
                      "&:hover": {
                        bgcolor: sector.light,
                        borderColor: sector.color,
                      },
                    }}
                  >
                    Khám phá ngành học
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* ================= ƯU ĐIỂM HỆ THỐNG ================= */}
    
<Box sx={{ bgcolor: "#EAF4ED", py: { xs: 6, md: 8 } }}>
  <Container maxWidth="lg">
    <Box textAlign="center" mb={5}>
      <Typography
        fontWeight={800}
        color="#175E40"
        fontSize={{ xs: 25, md: 32 }}
        mb={1}
        fontFamily={"'Lexend', sans-serif"}
      >
        Trải nghiệm học tập hiện đại
      </Typography>

      <Typography color="text.secondary">
        Hỗ trợ đoàn sinh học tập và kiểm tra kiến thức dễ dàng hơn.
      </Typography>
    </Box>

    <Grid container spacing={3}>
      {features.map((feature, index) => (
        <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              p: 3,
              textAlign: "center",
              borderRadius: 4,
              bgcolor: "#FFFFFF",
              border: "1px solid #E1EBE3",
              transition: "all 0.3s ease",
                 fontFamily: "'Lexend', sans-serif",
              "&:hover": {
                transform: "translateY(-6px)",
                boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
              },
            }}
          >
            <Avatar
              sx={{
                width: 65,
                height: 65,
                mx: "auto",
                mb: 2,
                bgcolor: `${feature.color}18`,
                color: feature.color,
              }}
            >
              {feature.icon}
            </Avatar>

            <Typography fontWeight={800} mb={1} fontFamily={"'Lexend', sans-serif"}>
              {feature.title}
            </Typography>

            <Typography
              color="text.secondary"
              fontSize={14}
              lineHeight={1.8}
            >
              {feature.desc}
            </Typography>
          </Card>
        </Grid>
      ))}
    </Grid>
  </Container>
</Box>


      {/* ================= QUY TRÌNH THI ================= */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box textAlign="center" mb={5}>
          <Typography
            fontWeight={800}
            color="#175E40"
            fontSize={{ xs: 25, md: 32 }}
            fontFamily={"'Lexend', sans-serif"}
          >
            Bắt đầu hành trình tu học
          </Typography>
          <Typography color="text.secondary" mt={1}>
            Chỉ với 4 bước đơn giản để tham gia kỳ thi trực tuyến.
          </Typography>
        </Box>

        <Grid container spacing={2}>
          {[
            ["01", "Chọn ngành học", "Lựa chọn ngành Oanh, Thiếu hoặc Thanh."],
            ["02", "Chọn bậc học", "Khám phá bậc học phù hợp với mình."],
            ["03", "Chọn bộ đề thi", "Lựa chọn đề thi và bắt đầu làm bài."],
            ["04", "Xem kết quả", "Theo dõi điểm số và kết quả học tập."],
          ].map(([number, title, desc], index) => (
            <Grid item xs={12} sm={6} md={3} key={number}>
              <Box
                sx={{
                  textAlign: "center",
                  p: 2,
                  position: "relative",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: "#D6E9DC",
                    lineHeight: 1.3,
                  }}
                >
                  {number}
                </Typography>

                <Typography
                  fontWeight={800}
                  color="#175E40"
                  fontSize={18}
                  mb={1}
                  fontFamily={"'Lexend', sans-serif"}
                >
                  {title}
                </Typography>

                <Typography color="text.secondary" fontSize={14}>
                  {desc}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        <Box
          sx={{
            mt: 5,
            p: { xs: 3, md: 5 },
            borderRadius: 5,
            textAlign: "center",
            color: "#fff",
            background: "linear-gradient(120deg, #07563B, #159767)",
          }}
        >
          <CheckCircle sx={{ fontSize: 48, color: "#F7D98B", mb: 1 }} />

          <Typography
            fontWeight={800}
            fontSize={{ xs: 22, md: 30 }}
            mb={1.5}
          >
            Sẵn sàng bắt đầu chưa?
          </Typography>

          <Typography
            sx={{
              color: "rgba(255,255,255,0.85)",
              mb: 3,
            }}
          >
            Hãy bắt đầu hành trình khám phá tri thức Phật pháp ngay hôm nay!
          </Typography>

          <Button
            onClick={handleStart}
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            sx={{
              bgcolor: "#F7D98B",
              color: "#155A3C",
              fontWeight: 800,
              px: 4,
              py: 1.5,
              borderRadius: 3,
              "&:hover": { bgcolor: "#FFE5A9" },
            }}
          >
            Khám phá các ngành học
          </Button>
        </Box>
      </Container>

      {/* ================= FOOTER ================= */}
      <Box
        sx={{
          bgcolor: "#06432F",
          color: "#fff",
          py: 4,
          textAlign: "center",
        }}
      >
        <Container maxWidth="lg">
          <Spa sx={{ fontSize: 35, color: "#F7D98B", mb: 1 }} />

          <Typography fontWeight={800} fontSize={18}>
            HỆ THỐNG THI TRỰC TUYẾN PHẬT PHÁP
          </Typography>

          <Typography
            fontSize={14}
            color="rgba(255,255,255,0.7)"
            mt={1}
          >
            Tu học tinh tấn – Rèn luyện bản thân – Phụng sự nhân sinh
          </Typography>

          <Divider sx={{ my: 2, borderColor: "rgba(255,255,255,0.15)" }} />

          <Typography fontSize={12} color="rgba(255,255,255,0.6)">
            © {new Date().getFullYear()} Hệ thống học tập và thi trực tuyến Phật pháp.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
