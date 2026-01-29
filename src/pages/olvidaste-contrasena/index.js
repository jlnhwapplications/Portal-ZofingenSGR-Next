import { useState } from "react"
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  IconButton,
  Fade,
  Slide,
  Grow,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Chip,
  useTheme,
  useMediaQuery,
  InputAdornment,
} from "@mui/material"
import { alpha, styled } from "@mui/material/styles"
import Icon from "../../@core/components/icon"
import ReCAPTCHA from "react-google-recaptcha"
import toast from "react-hot-toast"
import BlankLayout from "@/@core/layouts/BlankLayout"
import EmailIcon from "@mui/icons-material/Email"
import { useToast } from "@/@core/components/toast/ToastProvider"
import { RecaptchaKey, Version } from "@/keys"
import { useAuth } from '@/hooks/useAuth'
import Link from "next/link"
import Image from "next/image"
// Styled Components

const BackgroundContainer = styled(Box)(({ theme }) => ({
  height: "100vh",
  position: "relative",
  overflow: "hidden",

  display: "grid",
  gridTemplateRows: "1fr auto 1fr",
  justifyItems: "center",
  alignItems: "center",

  padding: theme.spacing(2),

  background: `
    linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.18)} 0%, ${alpha(theme.palette.secondary.main, 0.12)} 100%),
    url("/images/fondo2.jpg") center/cover no-repeat
  `,

  "&::before": {
    content: '""',
    position: "absolute",
    inset: 0,
    background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.15)}, transparent 50%)`,
    zIndex: 0,
  },

  [theme.breakpoints.down("sm")]: {
    padding: theme.spacing(2),
    backgroundPosition: "center top",
  },
}));

const ContentWrapper = styled(Box)(({ theme }) => ({
  width: "100%",
  maxWidth: 440,
  marginInline: "auto",
  zIndex: 1,

  display: "grid",
  gridTemplateRows: "1fr auto 1fr",
  justifyItems: "center",
  alignItems: "center",
  rowGap: theme.spacing(2),

  height: "100%",
  minHeight: "100vh",

  [theme.breakpoints.down("lg")]: { maxWidth: 460 },
  [theme.breakpoints.down("md")]: { maxWidth: 420 },
  [theme.breakpoints.down("sm")]: { maxWidth: "100%" },
}));

const LogoWrapper = styled(Box)(({ theme }) => ({
  width: "100%",
  display: "flex",
  justifyContent: "center",
  "& img": { width: "100%", height: "auto" },
}));

const GlassCard = styled(Paper)(({ theme }) => {
  const isDark = theme.palette.mode === "dark";

  return {
    width: "100%",
    maxWidth: 440,
    position: "relative",
    zIndex: 2,

    backdropFilter: "blur(16px)",
    backgroundColor: alpha(theme.palette.background.paper, isDark ? 0.72 : 0.88),
    border: `1px solid ${alpha(theme.palette.divider, isDark ? 0.45 : 0.7)}`,
    boxShadow: isDark
      ? "0 20px 45px rgba(0,0,0,0.55)"
      : "0 20px 45px rgba(0,0,0,0.12)",

    padding: theme.spacing(4),
    borderRadius: theme.spacing(4),

    // 👇 notebook
    [theme.breakpoints.down("lg")]: {
      maxWidth: 420,
      padding: theme.spacing(3.5),
    },

    // 👇 mobile
    [theme.breakpoints.down("sm")]: {
      maxWidth: "100%",
      padding: theme.spacing(2.5),
      borderRadius: theme.spacing(2.5),
      backdropFilter: "blur(12px)",
    },
  };
});

const ThemeToggle = styled(IconButton)(({ theme, darkMode }) => ({
  position: "absolute",
  top: 20,
  right: 20,
  zIndex: 3,
  backgroundColor: darkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
  backdropFilter: "blur(10px)",
  border: darkMode ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(0, 0, 0, 0.1)",
  color: darkMode ? "#fff" : "#000",
  "&:hover": {
    backgroundColor: darkMode ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)",
    transform: "scale(1.05)",
  },
  transition: "all 0.3s ease",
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

const GradientButton = styled(Button)(({ theme, darkMode }) => ({
  borderRadius: 12,
  padding: theme.spacing(1.5, 4),
  background: theme.palette.primary.main,
  color: theme.palette.text.primary,
  //   ? "linear-gradient(45deg, #667eea 0%, #764ba2 100%)"
  //   : "linear-gradient(45deg, #2196F3 0%, #1976D2 100%)",
  boxShadow: darkMode ? "0 8px 32px rgba(102, 126, 234, 0.3)" : "0 8px 32px rgba(33, 150, 243, 0.3)",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: darkMode ? "0 12px 40px rgba(102, 126, 234, 0.4)" : "0 12px 40px rgba(33, 150, 243, 0.4)",
  },
  "&:disabled": {
    background: darkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
    boxShadow: "none",
  },
}))

const FeatureChip = styled(Chip)(({ theme, darkMode }) => ({
  margin: theme.spacing(0.5),
  backgroundColor: darkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
  // color: darkMode ? "#fff" : "#000",
  border: darkMode ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(0, 0, 0, 0.1)",
  "&:hover": {
    backgroundColor: darkMode ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.08)",
  },
}))

const ForgotPassword = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"))
  const [darkMode, setDarkMode] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [robot, setRobot] = useState(true)
  const [emailSent, setEmailSent] = useState(false)
  const { toast } = useToast()
  const steps = ["Correo", "Verificación", "Confirmación"]
  const esPantallaChica = useMediaQuery(theme => theme.breakpoints.down('xl'))
  const auth = useAuth()

  const handleThemeToggle = () => {
    setDarkMode(!darkMode)
  }

  const handleEmailChange = (e) => {
    setEmail(e.target.value)
  }

  const robotOnChange = (value) => {
    setRobot(!!value)
  }

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
  }

  const handleNext = () => {
    if (activeStep === 0) {
      if (!email) {
        toast.error("El correo es requerido")
        return
      }
      if (!validateEmail(email)) {
        toast.error("Por favor ingresa un email válido")
        return
      }
    }

    if (activeStep === 1) {
      if (!robot) {
        toast.error("Debes confirmar que no eres un robot")
        return
      }
      handleForgotPasswordSubmit()
      return
    }

    setActiveStep((prevStep) => prevStep + 1)
  }

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1)
  }

  const handleForgotPasswordSubmit = async () => {
    setLoading(true)

    try {
      if (!email) {
        toast.error('El correo es requerido!', {
          theme: "dark",
          position: "top-center",
          autoClose: 1500,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setLoading(false)
        return
      }
      if (!robot) {
        toast.error('Debes confirmar que no eres un robot!', {
          theme: "dark",
          position: "top-center",
          autoClose: 1500,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setLoading(false)
        return
      }
      // Llama a la función `forgotPassword` del contexto de autenticación con el correo electrónico
      await auth.forgotPassword(email);
      // Puedes mostrar un mensaje al usuario indicando que se ha enviado un correo electrónico de recuperación de contraseña
      setEmailSent(true)
      setActiveStep(2)
      setLoading(false)
      toast.success('Se ha enviado un correo electrónico de recuperación de contraseña.', {
        theme: "dark",
        position: "top-center",
        autoClose: 1500,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } catch (error) {
      setLoading(false)
      switch (error.code) {
        case 'auth/invalid-email':
          toast.error('El correo electrónico proporcionado no es válido.', {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          break;
        case 'auth/user-not-found':
          toast.error('No se encontró ningún usuario con el correo electrónico proporcionado.', {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          break;
        case 'auth/too-many-requests':
          toast.error('Demasiadas solicitudes. Por favor, inténtelo de nuevo más tarde.', {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          break;
        default:
          toast.error('Se produjo un error al solicitar el restablecimiento de contraseña.', {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
      }
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Fade in timeout={400}>
            <Box>
              <Box sx={{ textAlign: "center" }} >
                <Icon
                  icon="mdi:lock-reset"
                  style={{
                    fontSize: 50,
                    color: darkMode ? "#667eea" : "#2196F3",
                    marginBottom: 4,
                  }}
                />
                <Typography
                  variant={esPantallaChica ? "h6" : "h5"}
                  sx={{
                    fontWeight: 700,
                    mb: 1,
                  }}
                >
                  ¿Olvidaste tu contraseña?
                </Typography>
                <Typography
                  variant={esPantallaChica ? "body2" : "body1"}
                  sx={{
                    mb: 2,
                  }}
                >
                  No te preocupes, te ayudamos a recuperarla
                </Typography>
              </Box>
              <StyledTextField
                fullWidth
                type="email"
                label="Correo electrónico"
                value={email}
                onChange={handleEmailChange}
                darkMode={darkMode}
                sx={{ my: 3 }}
                autoFocus
                error={email && !validateEmail(email)}
                size={esPantallaChica ? 'small' : 'medium'}
                helperText={email && !validateEmail(email) ? "Ingresa un correo válido" : ""}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Fade >
        )
      case 1:
        return (
          <Fade in timeout={600}>
            <Box>
              <Box sx={{ textAlign: "center", mb: 2 }}>
                <Icon
                  icon="mdi:robot"
                  style={{
                    fontSize: 44,
                    color: darkMode ? "#667eea" : "#2196F3",
                    marginBottom: 10,
                  }}
                />
                <Typography
                  variant={esPantallaChica ? "h6" : "h5"}
                  sx={{
                    fontWeight: 700,
                    mb: 1,
                  }}
                >
                  Verificación de seguridad
                </Typography>
                <Typography
                  variant={esPantallaChica ? "body2" : "body1"}
                  sx={{
                    mb: 1,
                  }}
                >
                  Confirma que no eres un robot
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
                <ReCAPTCHA
                  size={2}
                  className=""
                  render="explicit"
                  sitekey={RecaptchaKey}
                  onChange={e => robotOnChange(e)}
                  // theme={"dark"}
                />
              </Box>
              <Alert
                severity="info"
                sx={{
                  p: 0,
                  mb: 1,
                  backgroundColor: darkMode ? "rgba(33, 150, 243, 0.1)" : "rgba(33, 150, 243, 0.05)",
                }}
              >
                Correo: <strong>{email}</strong>
              </Alert>
            </Box>
          </Fade>
        )
      case 2:
        return (
          <Grow in timeout={600}>
            <Box sx={{ textAlign: "center" }}>
              <Icon
                icon="mdi:email-check"
                style={{
                  fontSize: 64,
                  color: "#4caf50",
                  marginBottom: 4,
                }}
              />
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  mb: 2,
                  // color: darkMode ? "#fff" : "#000",
                }}
              >
                ¡Correo enviado!
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  // color: darkMode ? "rgba(255, 255, 255, 0.7)" : "rgba(0, 0, 0, 0.6)",
                  mb: 3,
                }}
              >
                Si tu correo se encuentra registrado, las instrucciones de recuperación deberán estar en tu correo electrónico.
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  // color: darkMode ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.4)",
                  mb: 4,
                }}
              >
                Revisa tu bandeja de entrada y spam
              </Typography>

              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, justifyContent: "center", mb: 3 }}>
                <FeatureChip icon={<Icon color={theme.palette.primary.main} icon="mdi:email" />} label="Revisa tu email" darkMode={darkMode} />
                <FeatureChip icon={<Icon color={theme.palette.primary.main} icon="mdi:folder-alert" />} label="Verifica spam" darkMode={darkMode} />
              </Box>
            </Box>
          </Grow>
        )

      default:
        return null
    }
  }

  return (
    <BackgroundContainer darkMode={darkMode}>
      <ContentWrapper>
        <Box>
          <LogoWrapper sx={{ maxWidth: { xs: 200, sm: 240, lg: 280 } }}>
            <Image src="/images/SGROC-Negro.png" alt="Evolución" width={220} height={57} priority />
          </LogoWrapper>
        </Box>
        <ThemeToggle darkMode={darkMode} onClick={handleThemeToggle}>
          <Icon icon={darkMode ? "mdi:weather-sunny" : "mdi:weather-night"} />
        </ThemeToggle>
        <GlassCard darkMode={darkMode}>
          <Box sx={{ mb: 1 }}>
            <Stepper
              activeStep={activeStep}
              alternativeLabel={!isMobile}
              orientation="horizontal"
              sx={(theme) => ({
                mb: isMobile ? 1 : 2,

                "& .MuiStepLabel-label": {
                  fontSize: isMobile ? "0.75rem" : "0.85rem",
                  fontWeight: 600,
                },

                "& .MuiStepIcon-root": {
                  fontSize: isMobile ? 20 : 24,
                },
              })}
            >
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          <Box sx={{ minHeight: 200 }}>{renderStepContent(activeStep)}</Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}>
            <Button
              disabled={activeStep === 0 || activeStep === 2}
              onClick={handleBack}
              sx={{
                color: darkMode ? "rgba(255, 255, 255, 0.7)" : "rgba(0, 0, 0, 0.6)",
                "&:hover": {
                  backgroundColor: darkMode ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)",
                },
              }}
            >
              Atrás
            </Button>

            {activeStep < 2 && (
              <GradientButton onClick={handleNext} disabled={loading} darkMode={darkMode} sx={{ position: "relative" }}>
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : activeStep === 1 ? (
                  "Enviar instrucciones"
                ) : (
                  "Continuar"
                )}
              </GradientButton>
            )}
            {activeStep === 2 && (
              <GradientButton onClick={() => (window.location.href = "/login")} darkMode={darkMode}>
                Volver al login
              </GradientButton>
            )}
          </Box>
          {activeStep === 0 && (
            <Box sx={{ textAlign: "center", mt: 3 }}>
              <Typography
                variant="body2"
                sx={{
                  // color: darkMode ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.4)",
                }}
              >
                ¿Recordaste tu contraseña?{" "}
                <Link href="/login" style={{ textDecoration: 'none' }} passHref>
                  <Typography
                    component="span"
                    color="primary"
                    fontWeight={600}
                    sx={{
                      fontSize: { xs: 14, xl: 16 },
                      textDecoration: "none",
                      "&:hover": { textDecoration: "underline" },
                    }}
                  >
                    Iniciar sesión
                  </Typography>
                </Link>
              </Typography>
            </Box>
          )}
        </GlassCard>
        <Box>
          <LogoWrapper sx={{ maxWidth: { xs: 160, sm: 170, lg: 180 } }}>
            <Image src="/images/WebPortal.png" alt="Web Portal" width={373} height={124} />
          </LogoWrapper>
        </Box>
      </ContentWrapper>
      <Box position="absolute" bottom={16} left={16} sx={{ opacity: 0.6 }}>
        <Typography variant="caption" color="text.secondary">
          v{Version}
        </Typography>
      </Box>
    </BackgroundContainer>
  )
}

ForgotPassword.getLayout = page => <BlankLayout>{page}</BlankLayout>
ForgotPassword.guestGuard = true

export default ForgotPassword
