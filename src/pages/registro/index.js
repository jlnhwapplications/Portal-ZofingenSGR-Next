import { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Container,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  OutlinedInput,
  FormHelperText,
  Divider,
  Chip,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  Grid,
  Card,
  CardContent,
  Fade,
  Slide,
  Grow,
  Zoom,
  Collapse,
  useTheme,
  useMediaQuery,
  CircularProgress,
  styled,
  Alert,
  FormControlLabel,
  Checkbox,
  alpha,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Icon from "../../@core/components/icon";
import BlankLayout from "@/@core/layouts/BlankLayout";
import SecurityIcon from "@mui/icons-material/Security";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import Link from "next/link";
import ReCAPTCHA from "react-google-recaptcha";
import { RecaptchaKey, Version } from "@/keys";
import { useToast } from "@/@core/components/toast/ToastProvider";
import { useAuth } from "@/hooks/useAuth";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import Image from "next/image";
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


const LoginContainer = styled(Box)(({ theme }) => ({
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: `
    linear-gradient(135deg, ${theme.palette.primary.main}35 0%, ${theme.palette.secondary.main}25 100%),
    url("/images/fondo2.jpg") center/cover no-repeat
  `,
  position: "relative",
  overflow: "hidden",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'url("/subtle-geometric-overlay.png") repeat',
    opacity: 0.08,
    zIndex: 0,
  },
  "&::after": {
    content: '""',
    position: "absolute",
    top: "-50%",
    right: "-50%",
    width: "200%",
    height: "200%",
    background: `radial-gradient(circle, ${theme.palette.primary.main}15, transparent 50%)`,
    animation: "float 20s ease-in-out infinite",
    zIndex: 0,
  },
  "@keyframes float": {
    "0%, 100%": {
      transform: "translate(0, 0) rotate(0deg)",
    },
    "33%": {
      transform: "translate(-30px, -30px) rotate(120deg)",
    },
    "66%": {
      transform: "translate(30px, -20px) rotate(240deg)",
    },
  },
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

const GradientButton = styled(Button)(({ theme, darkMode }) => ({
  borderRadius: 12,
  padding: theme.spacing(1.5, 4),
  background: theme.palette.primary.main,
  color: theme.palette.text.primary,
  //   ? "linear-gradient(45deg, #667eea 0%, #764ba2 100%)"
  //   : "linear-gradient(45deg, #2196F3 0%, #1976D2 100%)",
  boxShadow: darkMode
    ? "0 8px 32px rgba(102, 126, 234, 0.3)"
    : "0 8px 32px rgba(33, 150, 243, 0.3)",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: darkMode
      ? "0 12px 40px rgba(102, 126, 234, 0.4)"
      : "0 12px 40px rgba(33, 150, 243, 0.4)",
  },
  "&:disabled": {
    background: darkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
    boxShadow: "none",
  },
}));

const LoginCard = styled(Paper)(({ theme, esPantallaChica }) => ({
  padding: theme.spacing(esPantallaChica ? 4 : 6),
  borderRadius: theme.spacing(3),
  boxShadow: "0 25px 80px rgba(0,0,0,0.15)",
  backdropFilter: "blur(20px)",
  background: `${theme.palette.background.paper}95`,
  border: `1px solid ${theme.palette.divider}40`,
  position: "relative",
  zIndex: 1,
  maxWidth: 480,
  width: "100%",
  transition: "all 0.3s ease-in-out",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: theme.spacing(3),
    background: `linear-gradient(135deg, ${theme.palette.primary.main}08, ${theme.palette.secondary.main}05)`,
    zIndex: -1,
  },
  [theme.breakpoints.down("sm")]: {
    padding: theme.spacing(4),
    margin: theme.spacing(0),
    borderRadius: theme.spacing(2),
    background: `${theme.palette.background.paper}98`,
  },
}));

const BrandSection = styled(Box)(({ theme, esPantallaChica }) => ({
  textAlign: "center",
  marginBottom: theme.spacing(4),
  "& .brand-icon": {
    width: esPantallaChica ? 38 : 54,
    height: esPantallaChica ? 38 : 54,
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
}));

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
}));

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

const Register = ({ onSwitchToLogin }) => {
  const theme = useTheme();
  const [registerSuccess, setRegiterSuccess] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [robot, setRobot] = useState(false);
  const { toast } = useToast();
  // States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [passwordStrength, setPasswordStrength] = useState(0);
  // Animation states
  const [showForm, setShowForm] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const auth = useAuth();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const esPantallaChica = useMediaQuery((theme) =>
    theme.breakpoints.down("xl")
  );
  const steps = ["Correo", "Credenciales", "Confirmación"];

  const onSubmit = async (data) => {
    const { email, password, usuario } = data;
    try {
      if (!robot) {
        toast.error("Debes confirmar que no eres un robot!", {
          theme: "dark",
          position: "top-center",
          autoClose: 1500,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setLoading(false);
        return
      }
      setLoading(true);
      const result = await auth.register({
        email,
        password,
        nombreUsuario: usuario,
      });
      if (result.success) {
        setRegiterSuccess(true);
        setShowSuccess(true);
        handleNext();
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      setRegiterSuccess(false);
      let errorMessage = "Error desconocido";
      // Maneja errores de Firebase Auth aquí
      switch (error.code) {
        case "auth/email-already-in-use":
          toast.error("El correo electrónico ya está en uso por otra cuenta.", {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          errorMessage =
            "El correo electrónico ya está en uso por otra cuenta.";
          break;
        case "auth/invalid-email":
          toast.error(
            "La dirección de correo electrónico proporcionada no es válida.",
            {
              theme: "dark",
              position: "top-center",
              autoClose: 1500,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            }
          );
          errorMessage =
            "La dirección de correo electrónico proporcionada no es válida.";
          break;
        case "auth/operation-not-allowed":
          toast.error("La operación de registro no está permitida.", {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          errorMessage = "La operación de registro no está permitida.";
          break;
        case "auth/weak-password":
          toast.error("La contraseña proporcionada es demasiado débil.", {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          errorMessage = "La contraseña proporcionada es demasiado débil.";
          break;
        case "auth/network-request-failed":
          toast.error("Hubo un problema de red al registrar la cuenta.", {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          errorMessage = "Hubo un problema de red al registrar la cuenta.";
          break;
        case "auth/app-deleted":
          toast.error(
            "La instancia de la aplicación Firebase ha sido eliminada.",
            {
              theme: "dark",
              position: "top-center",
              autoClose: 1500,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            }
          );
          errorMessage =
            "La instancia de la aplicación Firebase ha sido eliminada.";
          break;
        case "auth/app-not-authorized":
          toast.error(
            "La aplicación no está autorizada para acceder a Firebase.",
            {
              theme: "dark",
              position: "top-center",
              autoClose: 1500,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            }
          );
          errorMessage =
            "La aplicación no está autorizada para acceder a Firebase.";
          break;
        case "auth/argument-error":
          toast.error("Error de argumento al registrar la cuenta.", {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          errorMessage = "Error de argumento al registrar la cuenta.";
          break;
        case "auth/internal-error":
          toast.error("Error interno al registrar la cuenta.", {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          errorMessage = "Error interno al registrar la cuenta.";
          break;
        case "auth/missing-iframe-start":
          toast.error("Falta el iframe de inicio al registrar la cuenta.", {
            theme: "dark",
            position: "top-center",
            autoClose: 1500,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          errorMessage = "Falta el iframe de inicio al registrar la cuenta.";
          break;
        default:
          // Puedes agregar más casos según sea necesario para otros códigos de error
          break;
      }
      setError("email", {
        type: "manual",
        message: errorMessage,
      });
    }
  };

  const robotOnChange = (value) => {
    if (value) {
      setRobot(true);
    } else {
      setRobot(false);
    }
  };

  const stepSchemas = [
    yup.object().shape({
      email: yup
        .string()
        .email("Email inválido")
        .required("El correo es requerido"),
    }),
    yup.object().shape({
      password: yup
        .string()
        .min(8, "Mínimo 8 caracteres")
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
          "Debe contener mayúscula, minúscula y número"
        )
        .required("La contraseña es requerida"),
      confirmPassword: yup
        .string()
        .oneOf([yup.ref("password")], "Las contraseñas no coinciden")
        .required("Confirma tu contraseña"),
    }),
  ];

  const defaultValues = {
    email: "",
    password: "",
    confirmPassword: "",
  };

  const {
    control,
    setError,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isValid },
  } = useForm({
    defaultValues,
    mode: "onBlur",
    resolver: yupResolver(stepSchemas[activeStep]),
  });

  const watchedPassword = watch("password");

  // Password strength calculation
  useEffect(() => {
    if (watchedPassword) {
      let strength = 0;
      if (watchedPassword.length >= 8) strength += 25;
      if (/[A-Z]/.test(watchedPassword)) strength += 25;
      if (/[a-z]/.test(watchedPassword)) strength += 25;
      if (/\d/.test(watchedPassword)) strength += 25;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [watchedPassword]);

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 50) return "error";
    if (passwordStrength < 75) return "warning";
    return "success";
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 25) return "Muy débil";
    if (passwordStrength < 50) return "Débil";
    if (passwordStrength < 75) return "Buena";
    return "Excelente";
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Fade in timeout={400}>
            <Box>
              <Box sx={{ textAlign: "center" }}>
                <PersonAddAltIcon
                  sx={{
                    fontSize: 44,
                    color: darkMode ? "#667eea" : "#2196F3",
                  }}
                />
                <Typography
                  variant={esPantallaChica ? "h6" : "h5"}
                  sx={{
                    fontWeight: 700,
                    mb: 1,
                  }}
                >
                  Regístrate
                </Typography>
                <Typography
                  variant={esPantallaChica ? "body2" : "body2"}
                  sx={{
                    mb: 2,
                  }}
                >
                  Forma parte de nuestra comunidad en solo unos pasos!
                </Typography>
              </Box>
              <Grid item xs={12} sx={{ pt: 2 }}>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <StyledTextField
                      {...field}
                      fullWidth
                      label="Correo Electrónico"
                      type="email"
                      error={!!errors.email}
                      helperText={errors.email?.message || " "}
                      size={esPantallaChica ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon icon="mdi:email-outline" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>
            </Box>
          </Fade>
        );
      case 1:
        return (
          <Fade in timeout={600}>
            <Box>
              <Box sx={{ textAlign: "center", mb: 1 }}>
                <Typography
                  variant={esPantallaChica ? "h6" : "h5"}
                  sx={{
                    fontWeight: 700,
                    mb: 1,
                  }}
                >
                  Credenciales de Acceso
                </Typography>
              </Box>
              <Box>
                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Controller
                    name="password"
                    control={control}
                    rules={{ required: "La contraseña es obligatoria" }}
                    render={({ field }) => (
                      <StyledTextField
                        {...field}
                        fullWidth
                        label="Contraseña"
                        type={showPassword ? "text" : "password"}
                        error={!!errors.password}
                        helperText={errors.password?.message || " "}
                        size={esPantallaChica ? "small" : "medium"}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Icon icon="mdi:lock-outline" />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPassword((prev) => !prev)}
                                edge="end"
                                size="small"
                                aria-label={
                                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                                }
                              >
                                <Icon
                                  icon={
                                    showPassword
                                      ? "mdi:eye-off-outline"
                                      : "mdi:eye-outline"
                                  }
                                />
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                  {(watchedPassword && !esPantallaChica)&& (
                    <Box sx={{ p: 2 }}>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Typography variant="body2" sx={{ mr: 2 }}>
                          Fortaleza:
                        </Typography>
                        <Typography
                          variant="body2"
                          color={`${getPasswordStrengthColor()}.main`}
                        >
                          {getPasswordStrengthText()}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={passwordStrength}
                        color={getPasswordStrengthColor()}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  )}
                  <Grid item xs={12} sx={{ mt: 2 }}>
                    <Controller
                      name="confirmPassword"
                      control={control}
                      rules={{ required: "La contraseña es obligatoria" }}
                      render={({ field }) => (
                        <StyledTextField
                          {...field}
                          fullWidth
                          label="Confirmar Contraseña"
                          type={showConfirmPassword ? "text" : "password"}
                          error={!!errors.confirmPassword}
                          helperText={errors.confirmPassword?.message || " "}
                          size={esPantallaChica ? "small" : "medium"}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Icon icon="mdi:lock-outline" />
                              </InputAdornment>
                            ),
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => setShowPassword((prev) => !prev)}
                                  edge="end"
                                  size="small"
                                  aria-label={
                                    showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                                  }
                                >
                                  <Icon
                                    icon={
                                      showConfirmPassword
                                        ? "mdi:eye-off-outline"
                                        : "mdi:eye-outline"
                                    }
                                  />
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
                <Grid item xs={12}>
                  <ReCAPTCHA
                    size={4}
                    className=""
                    render="explicit"
                    sitekey={RecaptchaKey}
                    onChange={(e) => robotOnChange(e)}
                  />
                </Grid>
              </Box>
            </Box>
          </Fade>
        );
      case 2:
        return (
          <Grow in timeout={600}>
            <Box sx={{ textAlign: "center" }}>
              <Zoom in={showSuccess} timeout={300}>
                <Box textAlign="center" py={4}>
                  <Grow
                    in={showSuccess}
                    timeout={800}
                    style={{ transformOrigin: "center" }}
                  >
                    <CheckCircleIcon
                      sx={{ fontSize: 80, color: "success.main", mb: 2 }}
                    />
                  </Grow>
                  <Slide direction="up" in={showSuccess} timeout={300}>
                    <div>
                      <Typography
                        variant="h4"
                        fontWeight={700}
                        color="success.main"
                        gutterBottom
                      >
                        ¡Bienvenido!
                      </Typography>
                      <Typography variant="body1" color="text.secondary">
                        Registro exitoso. Redirigiendo...
                      </Typography>
                    </div>
                  </Slide>
                </Box>
              </Zoom>
            </Box>
          </Grow>
        );

      default:
        return null;
    }
  };

  const handleNext = async () => {
    const isStepValid = await trigger();
    if (isStepValid) {
      if (activeStep !== steps.length - 1) {
        setActiveStep((prevStep) => prevStep + 1);
      }
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  return (
    <BackgroundContainer darkMode={darkMode}>
      <ContentWrapper>
        <Box>
          <LogoWrapper sx={{ maxWidth: { xs: 200, sm: 240, lg: 280 } }}>
            <Image src="/images/SGROC-Negro.png" alt="Evolución" width={220} height={57} priority />
          </LogoWrapper>
        </Box>
        <GlassCard>
          <Box sx={{ mb: 1 }}>
            <Box sx={{ mb: 2 }}>
              <Stepper
                activeStep={activeStep}
                alternativeLabel={!isMobile}
                orientation={"horizontal"}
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
            <Slide direction="up" in={showForm} timeout={400}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Box sx={{ minHeight: 200 }}>
                  {renderStepContent(activeStep)}
                </Box>
                {(!registerSuccess || loading) && (
                  <Box textAlign="center">
                    <Typography variant="body2" color="text.secondary">
                      Ya tienes una cuenta?{" "}
                      <Link
                        href="/login"
                        style={{ textDecoration: "none" }}
                        passHref
                      >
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
                          Inicia Sesión
                        </Typography>
                      </Link>
                    </Typography>
                  </Box>
                )}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 2,
                  }}
                >
                  <Button
                    disabled={
                      activeStep === 0 || activeStep === 2 || loading
                    }
                    onClick={handleBack}
                    sx={{
                      color: darkMode
                        ? "rgba(255, 255, 255, 0.7)"
                        : "rgba(0, 0, 0, 0.6)",
                      "&:hover": {
                        backgroundColor: darkMode
                          ? "rgba(255, 255, 255, 0.05)"
                          : "rgba(0, 0, 0, 0.05)",
                      },
                    }}
                  >
                    Atrás
                  </Button>
                  {activeStep < 2 &&
                    (activeStep === 1 ? (
                      <SubmitButton
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={loading || !isValid}
                        sx={{ mb: 1, position: "relative" }}
                      >
                        {loading ? (
                          <CircularProgress size={24} color="inherit" />
                        ) : (
                          "Registrarse"
                        )}
                      </SubmitButton>
                    ) : (
                      <GradientButton
                        onClick={handleNext}
                        disabled={loading}
                        darkMode={darkMode}
                        sx={{ position: "relative" }}
                      >
                        Continuar
                      </GradientButton>
                    ))}
                  {activeStep === 2 && !registerSuccess && (
                    <GradientButton
                      onClick={() => (window.location.href = "/login")}
                      darkMode={darkMode}
                    >
                      Volver al login
                    </GradientButton>
                  )}
                </Box>
              </form>
            </Slide>
          </Box>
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
  );
};
Register.getLayout = (page) => <BlankLayout>{page}</BlankLayout>;

export default Register;
