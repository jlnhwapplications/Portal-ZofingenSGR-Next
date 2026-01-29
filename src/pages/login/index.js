import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  Divider,
  Paper,
  Container,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Alert,
  Fade,
  Slide,
  Grow,
  Zoom,
  Collapse,
} from "@mui/material"
import { alpha, styled } from "@mui/material/styles"
import { useForm, Controller } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"
// Icons
import VisibilityIcon from "@mui/icons-material/Visibility"
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff"
import EmailIcon from "@mui/icons-material/Email"
import LockIcon from "@mui/icons-material/Lock"
import GoogleIcon from "@mui/icons-material/Google"
import AppleIcon from "@mui/icons-material/Apple"
import SecurityIcon from "@mui/icons-material/Security"
import CheckCircleIcon from "@mui/icons-material/CheckCircle"
import BlankLayout from "@/@core/layouts/BlankLayout"
import { useAuth } from "@/hooks/useAuth"
import { useRouter } from "next/router"
import { useToast } from "@/@core/components/toast/ToastProvider"
import { loginToken } from "@/redux/token"
import { useDispatch } from "react-redux"
import Image from "next/image"
import { Version } from "@/keys"

const LoginContainer = styled(Box)(({ theme }) => ({
  height: "100vh",
  position: "relative",
  overflow: "hidden",

  display: "flex",
  justifyContent: "center",
  alignItems: "stretch", // importante: permite que el wrapper tome toda la altura

  background: `
  linear-gradient(135deg,
    ${alpha(theme.palette.primary.main, theme.palette.mode === "dark" ? 0.25 : 0.18)} 0%,
    ${alpha(theme.palette.secondary.main, theme.palette.mode === "dark" ? 0.20 : 0.12)} 100%
  ),
  url("/images/fondo2.jpg") center/cover no-repeat
`,

  "&::before": {
    content: '""',
    position: "absolute",
    inset: 0,
    background: 'url("/subtle-geometric-overlay.png") repeat',
    opacity: 0.08,
    zIndex: 0,
  },

  "&::after": {
    content: '""',
    position: "absolute",
    inset: "-50%",
    background: `radial-gradient(circle, ${theme.palette.primary.main}15, transparent 50%)`,
    animation: "float 20s ease-in-out infinite",
    zIndex: 0,
  },

  "@keyframes float": {
    "0%, 100%": { transform: "translate(0, 0) rotate(0deg)" },
    "33%": { transform: "translate(-30px, -30px) rotate(120deg)" },
    "66%": { transform: "translate(30px, -20px) rotate(240deg)" },
  },
}));

const TopZone = styled(Box)(({ theme }) => ({
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  paddingTop: theme.spacing(3),
  zIndex: 1,
}));

const CenterZone = styled(Box)(({ theme }) => ({
  flex: "0 0 auto",
  display: "flex",
  justifyContent: "center",
  zIndex: 1,
}));

const BottomZone = styled(Box)(({ theme }) => ({
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  paddingBottom: theme.spacing(3),
  zIndex: 1,
}));

const LoginCard = styled(Paper)(({ theme }) => {
  const isDark = theme.palette.mode === "dark";

  return {
    width: "100%",
    maxWidth: 440,
    marginInline: "auto",
    padding: theme.spacing(5),
    borderRadius: theme.spacing(5),
    position: "relative",
    zIndex: 1,
    backdropFilter: "blur(16px)",
    boxShadow: isDark
      ? "0 25px 80px rgba(0,0,0,0.55)"
      : "0 25px 80px rgba(0,0,0,0.15)",
    backgroundColor: alpha(theme.palette.background.paper, isDark ? 0.72 : 0.88),
    border: `1px solid ${alpha(theme.palette.divider, isDark ? 0.45 : 0.7)}`,

    [theme.breakpoints.down("sm")]: {
      maxWidth: "100%",
      padding: theme.spacing(4),
      borderRadius: theme.spacing(3),
    },
  };
});

const LogoWrapper = styled(Box)(({ theme }) => ({
  width: "100%",
  maxWidth: 280,
  display: "flex",
  justifyContent: "center",

  "& img": {
    width: "100%",
    height: "auto",
  },

  [theme.breakpoints.down("md")]: {
    maxWidth: 240,
  },

  [theme.breakpoints.down("sm")]: {
    maxWidth: 200,
  },
}));

const BottomLogoWrapper = styled(LogoWrapper)(({ theme }) => ({
  maxWidth: 180,

  [theme.breakpoints.down("md")]: {
    maxWidth: 170,
  },

  [theme.breakpoints.down("sm")]: {
    maxWidth: 160,
  },
}));

const ContentWrapper = styled(Box)(({ theme }) => ({
  position: "relative",
  zIndex: 1,

  width: "100%",
  marginInline: "auto",

  // Desktop grande
  maxWidth: 520,

  height: "100%",
  minHeight: "100vh",

  display: "grid",
  gridTemplateRows: "1fr auto 1fr",
  justifyItems: "center",
  alignItems: "center",
  rowGap: theme.spacing(3),

  padding: theme.spacing(3),

  // 👇 NOTEBOOKS (CLAVE)
  [theme.breakpoints.down("lg")]: {
    maxWidth: 460,
  },

  // 👇 NOTEBOOKS CHICAS / TABLETS
  [theme.breakpoints.down("md")]: {
    maxWidth: 420,
  },

  // 👇 MOBILE
  [theme.breakpoints.down("sm")]: {
    maxWidth: "100%",
    paddingInline: theme.spacing(2),
  },
}));

const BrandSection = styled(Box)(({ theme }) => ({
  textAlign: "center",
  marginBottom: theme.spacing(4),
  "& .brand-icon": {
    width: 54,
    height: 54,
    borderRadius: theme.spacing(2),
    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
    marginBottom: theme.spacing(2),
    boxShadow: `0 8px 32px ${theme.palette.primary.main}40`,
    transition: "transform 0.2s ease-in-out",
    cursor: "pointer",
    "&:hover": {
      transform: "scale(1.05)",
    },
    "&:active": {
      transform: "scale(0.95)",
    },
  },
}))

const SocialButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(1.5),
  padding: theme.spacing(1.5),
  textTransform: "none",
  fontWeight: 500,
  border: `1px solid ${theme.palette.divider}`,
  transition: "all 0.2s ease-in-out",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
    borderColor: theme.palette.primary.main,
  },
}))

const StyledTextField = styled(TextField)(({ theme }) => {
  const isDark = theme.palette.mode === "dark";

  return {
    "& .MuiOutlinedInput-root": {
      borderRadius: 12,
      transition: "all 0.2s ease-in-out",

      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: alpha(
          theme.palette.text.primary,
          isDark ? 0.18 : 0.16
        ),
      },

      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: alpha(theme.palette.text.primary, 0.28),
      },

      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: theme.palette.primary.main,
        borderWidth: 2,
      },

      /* 🔴 ESTADO ERROR */
      "&.Mui-error .MuiOutlinedInput-notchedOutline": {
        borderColor: alpha(
          theme.palette.error.main,
          isDark ? 0.6 : 0.75
        ),
        borderWidth: 1.5,
      },
    },

    /* Label */
    "& .MuiInputLabel-root": {
      fontWeight: 600,
    },

    "& .MuiInputLabel-root.Mui-error": {
      color: alpha(
        theme.palette.error.main,
        isDark ? 0.75 : 0.85
      ),
    },

    /* Helper text (mensaje de error) */
    "& .MuiFormHelperText-root": {
      marginLeft: 0,
      fontSize: "0.75rem",
      lineHeight: 1.4,
    },

    "& .MuiFormHelperText-root.Mui-error": {
      color: alpha(
        theme.palette.error.main,
        isDark ? 0.85 : 0.95
      ),
      fontWeight: 600,
    },

    /* Iconos */
    "& .MuiInputAdornment-root": {
      color: alpha(theme.palette.text.primary, 0.6),
    },

    "& .Mui-error .MuiInputAdornment-root": {
      color: alpha(
        theme.palette.error.main,
        isDark ? 0.7 : 0.8
      ),
    },
  };
});

// const StyledTextField = styled(TextField)(({ theme }) => {
//   const isDark = theme.palette.mode === "dark";

//   return {
//     "& .MuiOutlinedInput-root": {
//       borderRadius: theme.spacing(2),
//       backgroundColor: isDark
//         ? alpha(theme.palette.background.paper, 0.55)
//         : alpha(theme.palette.common.white, 0.96),

//       transition: "all 0.2s ease-in-out",

//       "& .MuiOutlinedInput-notchedOutline": {
//         borderColor: isDark
//           ? alpha(theme.palette.common.white, 0.16)
//           : alpha(theme.palette.common.black, 0.16),
//       },
//       "&:hover .MuiOutlinedInput-notchedOutline": {
//         borderColor: isDark
//           ? alpha(theme.palette.common.white, 0.28)
//           : alpha(theme.palette.common.black, 0.28),
//       },
//       "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
//         borderColor: theme.palette.primary.main,
//         borderWidth: 2,
//       },
//     },

//     "& .MuiInputLabel-root": { fontWeight: 600 },
//     "& .MuiInputAdornment-root": {
//       color: isDark
//         ? alpha(theme.palette.common.white, 0.65)
//         : alpha(theme.palette.common.black, 0.55),
//     },
//   };
// });

const SubmitButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(1.5),
  padding: theme.spacing(1.5),
  textTransform: "none",
  fontWeight: 600,
  fontSize: "1rem",
  boxShadow: `0 8px 32px ${theme.palette.primary.main}40`,
  transition: "all 0.2s ease-in-out",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: `0 12px 40px ${theme.palette.primary.main}50`,
  },
  "&:disabled": {
    transform: "none",
    boxShadow: "none",
  },
}))

const FeatureChip = styled(Box)(({ theme }) => {
  const isDark = theme.palette.mode === "dark";

  return {
    display: "inline-flex",
    alignItems: "center",
    gap: theme.spacing(0.75),
    padding: theme.spacing(0.75, 1.25),
    borderRadius: 999,
    fontWeight: 600,
    fontSize: 13,
    background: `${theme.palette.success.main}15`,
    color: theme.palette.success.main,
    backgroundColor: isDark
      ? alpha(theme.palette.common.white, 0.08)
      : alpha(theme.palette.common.black, 0.04),

    border: `1px solid ${isDark
      ? alpha(theme.palette.common.white, 0.12)
      : alpha(theme.palette.common.black, 0.08)
      }`,
  };
});

// Validation Schema
const schema = yup.object().shape({
  email: yup.string().email("Ingresa un correo electrónico válido").required("El correo electrónico es requerido"),
  password: yup
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .required("La contraseña es requerida"),
})

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [loginSuccess, setLoginSuccess] = useState(false)
  const [loginError, setLoginError] = useState("")
  const [mounted, setMounted] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const auth = useAuth()
  const theme = useTheme()
  const esPantallaChica = useMediaQuery(theme => theme.breakpoints.down('xl'))
  const { toast } = useToast()
  const dispatch = useDispatch()

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm({
    defaultValues: { email: "", password: "" },
    resolver: yupResolver(schema),
    mode: "onChange",
  })

  const watchedFields = watch()

  useEffect(() => {
    setMounted(true)
    setTimeout(() => setShowForm(true), 100)
    dispatch(loginToken());
  }, [])


  const onSubmit = async (data) => {
    setLoading(true)
    setLoginError("")
    const recordar = rememberMe;
    const { email, password } = data
    try {

      const result = await auth.login({ email, password, recordar });
      if (result.success) {
        setShowForm(false)
        setLoginSuccess(true)
        setShowSuccess(true)
      } else {
        // Mostrar error
        setShowForm(true)
        setLoginSuccess(false)
        setShowSuccess(false)
        toast.error(result.error.message)
      }
    } catch (error) {
      setLoading(false);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || 'auth/invalid-login-credentials') {
        toast.error('El correo electrónico o la contraseña no son válidos')
      } else {
        toast.error('Hubo un error al iniciar sesion.')
      }
    }
    finally {
      setLoading(false)
    }
  }

  const handleSocialLogin = (provider) => {
    console.log(`Login with ${provider}`)
    // Implement social login logic
  }

  if (!mounted) return null

  return (
    <LoginContainer>
      <ContentWrapper>
        <TopZone>
          <Fade in={mounted} timeout={200}>
            <LogoWrapper>
              <Image
                src="/images/SGROC-Negro.png"
                alt="Evolución"
                width={419}
                height={77}
                priority
              />
            </LogoWrapper>
          </Fade>

        </TopZone>
        {/* <Box flex={2} /> */}
        <CenterZone>
          <Fade in={mounted} timeout={200}>
            <LoginCard elevation={0}>
              {loginSuccess ? (
                <Zoom in={showSuccess} timeout={100}>
                  <Box textAlign="center" py={4}>
                    <Grow in={showSuccess} timeout={800} style={{ transformOrigin: "center" }}>
                      <CheckCircleIcon sx={{ fontSize: 80, color: "success.main", mb: 2 }} />
                    </Grow>
                    <Fade in={showSuccess} timeout={600}>
                      <div>
                        <Typography variant="h4" fontWeight={700} color="success.main" gutterBottom>
                          ¡Bienvenido!
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                          Inicio de sesión exitoso. Redirigiendo...
                        </Typography>
                      </div>
                    </Fade>
                  </Box>
                </Zoom>
              ) : (
                <Fade in={showForm} timeout={100}>
                  <div>
                    <Box
                    >
                      {/* Brand Section */}
                      <BrandSection>
                        {
                          !esPantallaChica ?
                            <div className="brand-icon">
                              <SecurityIcon sx={{ fontSize: { xs: 28, xl: 32 }, color: "white" }} />
                            </div> : null
                        }
                        <Fade in={showForm} timeout={100}>
                          <div>
                            <Typography variant={esPantallaChica ? "h6" : "h5"} fontWeight={800}>
                              Iniciar Sesión
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                              Accede a tu cuenta de forma segura
                            </Typography>
                          </div>
                        </Fade>

                        {/* Feature Chips */}
                        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1, mb: { sx: 1, xl: 3 } }}>
                          <FeatureChip>
                            <CheckCircleIcon sx={{ fontSize: { xs: 14, xl: 16 } }} />
                            Seguro
                          </FeatureChip>
                          <FeatureChip>
                            <CheckCircleIcon sx={{ fontSize: { xs: 14, xl: 16 } }} />
                            Rápido
                          </FeatureChip>
                          <FeatureChip>
                            <CheckCircleIcon sx={{ fontSize: { xs: 14, xl: 16 } }} />
                            Confiable
                          </FeatureChip>
                        </Box>
                      </BrandSection>
                      {/* Error Alert */}
                      <Collapse in={!!loginError} timeout={100}>
                        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                          {loginError}
                        </Alert>
                      </Collapse>
                      {/* Login Form */}
                      <Fade in={showForm} timeout={500}>
                        <form onSubmit={handleSubmit(onSubmit)} noValidate>
                          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>

                            <Controller
                              name="email"
                              control={control}
                              render={({ field }) => (
                                <StyledTextField
                                  {...field}
                                  fullWidth
                                  size={esPantallaChica ? 'small' : 'medium'}
                                  label="Correo Electrónico"
                                  autoFocus
                                  type="email"
                                  error={!!errors.email}
                                  helperText={errors.email?.message}
                                  InputProps={{
                                    startAdornment: (
                                      <InputAdornment position="start">
                                        <EmailIcon />
                                      </InputAdornment>
                                    ),
                                  }}
                                  sx={{ mb: 2 }}
                                />
                              )}
                            />


                            <Controller
                              name="password"
                              control={control}
                              render={({ field }) => (
                                <StyledTextField
                                  {...field}
                                  fullWidth
                                  label="Contraseña"
                                  type={showPassword ? "text" : "password"}
                                  error={!!errors.password}
                                  helperText={errors.password?.message}
                                  size={esPantallaChica ? 'small' : 'medium'}
                                  InputProps={{
                                    startAdornment: (
                                      <InputAdornment position="start">
                                        <LockIcon />
                                      </InputAdornment>
                                    ),
                                    endAdornment: (
                                      <InputAdornment position="end">
                                        <IconButton
                                          onClick={() => setShowPassword(!showPassword)}
                                          edge="end"
                                          size="small"
                                        >
                                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                      </InputAdornment>
                                    ),
                                  }}
                                />
                              )}
                            />
                          </Box>
                          {/* Remember Me & Forgot Password */}
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: { sx: 2, xl: 4 } }}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={rememberMe}
                                  onChange={(e) => setRememberMe(e.target.checked)}
                                  size="small"
                                />
                              }
                              label={
                                <Typography variant="body2" color="text.secondary">
                                  Recordarme
                                </Typography>
                              }
                            />
                            <Link href="/olvidaste-contrasena" style={{ textDecoration: 'none' }} passHref>
                              <Typography
                                variant="body2"
                                color="primary"
                                sx={{
                                  textDecoration: "none",
                                  fontWeight: 500,
                                  "&:hover": { textDecoration: "underline" },
                                }}
                              >
                                ¿Olvidaste tu contraseña?
                              </Typography>
                            </Link>
                          </Box>
                          {/* Submit Button */}
                          <SubmitButton
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={loading || !isValid}
                            sx={{ mb: 3, position: "relative" }}
                          >
                            {loading ? <CircularProgress size={24} color="inherit" /> : "Iniciar Sesión"}
                          </SubmitButton>

                          {/* Sign Up Link */}
                          <Box textAlign="center">
                            <Typography variant="body2" color="text.secondary">
                              ¿Todavía no eres socio??{" "}
                              <Link href="/solicitud-alta" style={{ textDecoration: 'none' }} passHref>
                                <Typography
                                  component="span"
                                  color="primary"
                                  fontWeight={600}
                                  variant="body2"
                                  sx={{
                                    // fontSize: { xs: 14, xl: 14 },
                                    textDecoration: "none",
                                    "&:hover": { textDecoration: "underline" },
                                  }}
                                >
                                  Regístrese aquí
                                </Typography>
                              </Link>
                            </Typography>
                          </Box>
                        </form>
                      </Fade>
                    </Box>
                  </div>
                </Fade>
              )}
            </LoginCard>
          </Fade>
        </CenterZone>
        {/* <Box flex={2} /> */}
        <BottomZone>
          <Fade in={mounted} timeout={200}>
            <BottomLogoWrapper>
              <Image
                src="/images/WebPortal.png"
                alt="Web Portal"
                width={473}
                height={174}
              />
            </BottomLogoWrapper>
          </Fade>
        </BottomZone>
        {/* Version Info */}
      </ContentWrapper>
      <Box position="absolute" bottom={16} left={16} sx={{ opacity: 0.6 }}>
        <Typography variant="caption" color="text.secondary">
          v{Version}
        </Typography>
      </Box>
    </LoginContainer >
  )
}

LoginPage.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default LoginPage
