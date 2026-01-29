// npm install react-joyride
"use client";

import Joyride, { STATUS } from "react-joyride";
import { useDispatch, useSelector } from "react-redux";
import { markTourAsSeen, stopTour } from "@/redux/tourOnboarding";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/AuthContext";
import { Box } from "@mui/material";
import { useRouter } from "next/router";

const steps = [
  {
    target: "#Resumen-de-Posición",
    placement: "right",
    content: (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Box component="strong">Paso 1 de 9</Box>
        <Box sx={{ textAlign: "left", mt: 1 }}>
          Aquí tienes tu resumen de posición.
        </Box>
      </Box>
    ),
  },
  {
    target: "#Mi-Documentación-Digital",
    placement: "right",
    content: (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Box component="strong">Paso 2 de 9</Box>
        <Box sx={{ textAlign: "left", mt: 1 }}>
          En Carpeta Digital podés administrar completamente tu documentación digital.
        </Box>
      </Box>
    ),
  },
  {
    target: "#Mis-Garantías",
    placement: "right",
    content: (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Box component="strong">Paso 3 de 9</Box>
        <Box sx={{ textAlign: "left", mt: 1 }}>
          En Garantías podés ver y gestionar las garantías que tenés.
        </Box>
      </Box>
    ),
  },
  {
    target: "#Mis-Líneas",
    placement: "right",
    content: (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Box component="strong">Paso 4 de 9</Box>
        <Box sx={{ textAlign: "left", mt: 1 }}>
          En Líneas podés ver y gestionar las líneas de crédito que tenés.
        </Box>
      </Box>
    ),
  },
  {
    target: "#Mis-Operaciones",
    placement: "right",
    content: (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Box component="strong">Paso 5 de 9</Box>
        <Box sx={{ textAlign: "left", mt: 1 }}>
          En Operaciones podés ver y gestionar las operaciones que tenés activas.
        </Box>
      </Box>
    ),
  },
  {
    target: "#perfil",
    placement: "right",
    content: (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Box component="strong">Paso 6 de 9</Box>
        <Box sx={{ textAlign: "left", mt: 1 }}>
          En Perfil podés ver y actualizar tus datos personales y de contacto.
        </Box>
      </Box>
    ),
  },
];

const OnboardingTour = () => {
  const dispatch = useDispatch();
  const { user } = useContext(AuthContext);
  const runFromStore = useSelector((state) => state.tourOnboarding.run);
  const router = useRouter();

  const [hasShownStep, setHasShownStep] = useState(false);

  const handleCallback = (data) => {
    const { status, action, type } = data;

    // Si alguna vez se mostró un tooltip, lo marcamos
    if (type === "step:after" || type === "tooltip") {
      setHasShownStep(true);
    }

    // Cerrar con la X => mismo comportamiento que "Saltar"
    const endTour =
      [STATUS.FINISHED, STATUS.SKIPPED].includes(status) || action === "close";

    if (endTour) {
      dispatch(stopTour());

      // ❗ Solo marcamos como visto si realmente se mostró algún paso
      if (hasShownStep && user?.uid) {
        dispatch(markTourAsSeen(user.uid));
      }
    }
  };

  // Rutas donde NO queremos correr el tour
  const blockPaths = ["/login", "/registro", "/olvidaste-contrasena", "/solicitud-alta"];

  if (!runFromStore || blockPaths.includes(router.pathname)) {
    return null;
  }

  return (
    <Joyride
      steps={steps}
      run={runFromStore}
      spotlightClicks={true}
      disableOverlayClose
      disableCloseOnEsc
      continuous
      showSkipButton
      disableBeacon
      scrollToFirstStep
      callback={handleCallback}
      locale={{
        back: "Atrás",
        close: "Cerrar",
        last: "Finalizar",
        next: "Siguiente",
        skip: "Saltar",
        open: "Abrir ayuda",
      }}
      styles={{
        options: {
          zIndex: 20000,
          primaryColor: "#ff1744",
          backgroundColor: "#0f172a",
          textColor: "#f9fafb",
          arrowColor: "#0f172a",
          overlayColor: "rgba(15, 23, 42, 0.6)",
        },
        tooltip: {
          borderRadius: 16,
          padding: "16px 20px",
          boxShadow: "0 15px 30px rgba(0, 0, 0, 0.4)",
          maxWidth: 360,
          transition: "all 0.5s ease",
          opacity: 1,
          transform: "translateY(0px)",
        },
        tooltipContainer: {
          opacity: 1,
          transition: "opacity 0.5s ease",
        },
        tooltipContent: {
          transition: "all 0.5s ease",
        },
        spotlight: {
          borderRadius: 10,
          boxShadow: "0 0 0 3px rgba(0, 188, 212, 0.7)",
           transition: "all 0.5s ease",
        },
      }}
    />
  );
};

export default OnboardingTour;
