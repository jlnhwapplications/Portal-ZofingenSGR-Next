import { AuthContext } from "@/context/AuthContext";
import useGetUnidadDeNegocio from "@/hooks/useGetUnidadDeNegocio"
import { useContext, useEffect, useState } from "react"

const NavigationIndex = () => {
  const { cuenta, userAdmin } = useContext(AuthContext);
  const { lineasActivas } = useGetUnidadDeNegocio()
  const [menu, setMenu] = useState([])

  useEffect(() => {
    if (userAdmin) {
      setMenu([{
        title: 'Usuarios',
        icon: 'ph:users-three-bold',
        path: '/panel',
        id: "nav-panel",
      }
      ])
    } else {
      if (cuenta?.new_estadodelsocio === 100000000 && lineasActivas) {
        setMenu([
          {
            title: 'Resumen de Posición',
            icon: 'mdi:home-outline',
            path: '/',
            id: "nav-home",
          },
          {
            title: 'Mi Documentación Digital',
            icon: 'mdi:file-document',
            path: '/carpeta-digital',
            id: "nav-carpeta-digital",
          },
          {
            title: 'Mis Garantías',
            icon: 'mdi:handshake-outline',
            path: '/garantias',
            id: "nav-garantias",
          },
          {
            title: 'Mis Líneas',
            icon: 'mdi:equalizer',
            path: '/lineas',
            id: "nav-lineas",
          },
          {
            title: 'Mis Operaciones',
            icon: 'mdi:file-sign',
            path: '/operaciones',
            id: "nav-operaciones",
          },
          {
            title: 'Perfil',
            icon: 'mdi:account-circle',
            path: '/perfil',
            id: "nav-perfil",
          },
        ])
      } else if (cuenta?.new_estadodelsocio === 100000000 && !lineasActivas)
        setMenu([
          {
            title: 'Resumen de Posición',
            icon: 'mdi:home-outline',
            path: '/',
            id: "nav-home",
          },
          {
            title: 'Mi Documentación Digital',
            icon: 'mdi:file-document',
            path: '/carpeta-digital',
            id: "nav-carpeta-digital",
          },
          {
            title: 'Mis Garantías',
            icon: 'mdi:handshake-outline',
            path: '/garantias',
            id: "nav-garantias",
          },
          {
            title: 'Mis Operaciones',
            icon: 'mdi:file-sign',
            path: '/operaciones',
            id: "nav-operaciones",
          },
          {
            title: 'Perfil',
            icon: 'mdi:account-circle',
            path: '/perfil',
            id: "nav-perfil",
          },
        ])
      else {
        setMenu([
          {
            title: 'Resumen de Posición',
            icon: 'mdi:home-outline',
            path: '/',
            id: "nav-home",
          },
          {
            title: 'Mi Documentación Digital',
            icon: 'mdi:file-document',
            path: '/carpeta-digital',
            id: "nav-carpeta-digital",
          },
          {
            title: 'Perfil',
            icon: 'mdi:account-circle',
            path: '/perfil',
            id: "nav-perfil",
          },
        ])
      }
    }
  }, [cuenta, lineasActivas])

  return (menu)
}

export default NavigationIndex