import React from "react";
import Stack from "@mui/material/Stack";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import "@fontsource/open-sans/latin-ext-400.css";
import "@fontsource/open-sans/latin-ext-500.css";
import "@fontsource/open-sans/latin-ext-600.css";
import "@fontsource/open-sans/latin-ext-700.css";
import MenuIcon from "@mui/icons-material/Menu";
import TemporaryDrawer from "./menubar";
import IconButton from "@mui/material/IconButton";
import { useState } from "react";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";

<style>
  @import
  url('https://fonts.googleapis.com/css2?family=National+Park:wght@200..800&family=Oswald:wght@200..700&display=swap');
</style>;

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <Stack
        direction={{ sx: "column", md: "row" }}
        spacing={16}
        sx={{
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Oswald , sans-serif",
        }}
      >
        <div>
          <Grid
            container
            sx={{
              justifyContent: "center",
              alignItems: "center",
              display: {
                xs: "none",
                md: "flex",
              },
            }}
          >
            <LocationOnIcon
              sx={{
                color: "#E68216",
                fontSize: "18px",
              }}
            />
            <Grid
              item
              xs={4}
              sx={{
                color: "#969696ff",
                transition: "color 0.5s ease-in-out",
                ":hover": {
                  color: "#E68216",
                  cursor: "pointer",
                },
              }}
            >
              <p style={{ fontSize: "14px", margin: 0, lineHeight: 1.5 }}>
                Làng Mỹ Lợi, xóm Mỹ Tích, Thôn 5, Vinh Lộc
              </p>
            </Grid>
          </Grid>
        </div>
        <div>
          <Grid
            container
            sx={{
              justifyContent: "center",
              alignItems: "center",
              display: {
                xs: "none",
                md: "flex",
              },
            }}
          >
            <PhoneAndroidIcon
              sx={{
                color: "#E68216",
                fontSize: "18px",
              }}
            />
            <Grid
              item
              xs={4}
              sx={{
                color: "#969696ff",
                transition: "color 0.5s ease-in-out",
                ":hover": {
                  color: "#E68216",
                  cursor: "pointer",
                },
              }}
            >
              <p style={{ fontSize: "14px", margin: 0, lineHeight: 1.5 }}>
                {" "}
                Hotline : 0999999999
              </p>
            </Grid>
          </Grid>
        </div>
      </Stack>
      <div
        className="header-menu"
        style={{
          padding: "10px 0",
          position: "sticky",
          top: 0,
          background: "white",
          zIndex: 1000,
          boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
          opacity: 0.7,
        }}
      >
        <Box
          sx={{
            paddingLeft: { xs: 0, md: "100px" },
            paddingRight: { xs: 0, md: "100px" },
          }}
        >
          <Box
            sx={{
              bgcolor: "#FFFFFF",
              display: { xs: "none", md: "flex" },
              alignItems: "center",
            }}
          >
            <Box sx={{ flex: 3 }}>
              {" "}
              <Grid size={{ xs: 6, md: 4 }}>
                <div className="logo">
                  <img
                    srcSet="/images/logo.png 300w, /images/logo.png 3000w"
                    sizes="(max-width: 300px) 300px, 600px"
                    src="/images/logo.png"
                    alt="Logo"
                  />
                </div>
              </Grid>
            </Box>
            <Box sx={{ flex: 7 }}>
              <Grid size={{ xs: 6, md: 12 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                    width: "80%",
                    textAlign: "center",
                  }}
                >
                  <Typography
                    sx={{
                      minWidth: 110,
                      fontSize: "20px",
                      fontFamily: '"Oswald" , sans-serif',
                      transition: "color 0.5s ease-in-out",
                      ":hover": {
                        color: "#E68216",
                        cursor: "pointer",
                      },
                      fontWeight: "400",
                    }}
                  >
                    <Link href="/" underline="none">
                      Trang chủ
                    </Link>
                  </Typography>
                  <Typography
                    sx={{
                      minWidth: 110,
                      fontSize: "20px",
                      fontFamily: '"Oswald" , sans-serif',
                      transition: "color 0.5s ease-in-out",
                      ":hover": {
                        color: "#E68216",
                        cursor: "pointer",
                      },
                      fontWeight: "400",
                    }}
                  >
                    <Link href="/tai-lieu-tu-hoc" underline="none">
                      Tài Liệu
                    </Link>
                  </Typography>
                  <Typography
                    sx={{
                      minWidth: 110,
                      fontFamily: '"Oswald" , sans-serif',
                      fontSize: "20px",
                      transition: "color 0.5s ease-in-out",
                      ":hover": {
                        color: "#E68216",
                        cursor: "pointer",
                      },
                      fontWeight: "400",
                    }}
                  >
                    <Link href="/nganh-hoc" underline="none">
                      Thi Online
                    </Link>
                  </Typography>
                  <Typography
                    sx={{
                      minWidth: 110,
                      fontSize: "20px",
                      fontFamily: '"Oswald" , sans-serif',
                      transition: "color 0.5s ease-in-out",
                      ":hover": {
                        color: "#E68216",
                        cursor: "pointer",
                      },
                      fontWeight: "400",
                    }}
                  >
                    <Link href="/lich-su-gd" underline="none">
                      Lịch Sử
                    </Link>
                  </Typography>
                  <Typography
                    sx={{
                      minWidth: 110,
                      fontFamily: '"Oswald" , sans-serif',
                      fontSize: "20px",
                      transition: "color 0.5s ease-in-out",
                      ":hover": {
                        color: "#E68216",
                        cursor: "pointer",
                      },
                      fontWeight: "400",
                    }}
                  >
                    <Link href="/hinh-anh" underline="none">
                      Hình Ảnh 
                    </Link>
                  </Typography>
                </Box>
              </Grid>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {user ? (
                      <>
                        <Typography sx={{ fontFamily: "Oswald, sans-serif" }}>
                          Xin chào,{" "}
                          {user.full_name || user.fullName || user.username}
                        </Typography>

                        {user.role === "admin" && (
                          <Link href="/admin" underline="none">
                            Quản trị
                          </Link>
                        )}

                        <Button
                          onClick={() => {
                            logout();
                            navigate("/");
                          }}
                          color="error"
                          size="small"
                        >
                          <LogoutIcon></LogoutIcon>
                        </Button>
                      </>
                    ) : (
                      <Link href="/login" underline="none">
                        <AccountCircleIcon />
                      </Link>
                    )}
                  </Box>
          </Box>


          <Box
            sx={{
              bgcolor: "#FFFFFF",
              display: { xs: "flex", md: "none" },
              justifyContent:'center'
            }}
          >
          </Box>

          <Box
            sx={{
              bgcolor: "#FFFFFF",
              display: { xs: "flex", md: "none" },
              justifyContent: "space-between",
              alignItems: "center",
              position: "relative",
              height: "60px",
            }}
          >
            <Box sx={{ zIndex: 2 }}>
              <IconButton onClick={() => setOpen(true)}>
                <MenuIcon />
              </IconButton>
            </Box>
            <Box
              sx={{
                position: "absolute",
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Box
                component="img"
                src="/images/logo.png"
                alt="Logo"
                sx={{
                  width: "auto",
                  height: "80px",
                  objectFit: "contain",
                }}
              />
            </Box>
          </Box>
        </Box>
      </div>
      <TemporaryDrawer open={open} setOpen={setOpen} />
      <Box
        sx={{
          marginTop: {
            xs: "5px", // áp dụng cho màn hình nhỏ
            md: "-50px", // áp dụng cho màn hình >= md
          },
          marginBottom: {
            md: "100px",
          },
        }}
      ></Box>
    </>
  );
}
