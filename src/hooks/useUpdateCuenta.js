import { AuthContext } from "@/context/AuthContext";
import {
    actualizarDatosCuenta,
} from '@/redux/Cuenta';
import { useContext } from "react";
import { useDispatch } from "react-redux";

const useUpdateCuenta = () => {
  const { token, user, actualizarPerfil } = useContext(AuthContext);
  const dispatch = useDispatch();

  const updateCuenta = (calle, nroDireccion, piso, depto, provincia_id, localidad,
     municipio, codigoPostal, inscripcion_id, pais_id, toast) => {
    return dispatch(actualizarDatosCuenta(user?.accountid, token, "", calle, nroDireccion, piso, depto, provincia_id, localidad,
        municipio, codigoPostal, inscripcion_id, pais_id, "", toast))
      .then(() => {
        actualizarPerfil()
      })
      .catch((error) => {
        console.error("Error:", error);
      });
  };

  return updateCuenta;
};

export default useUpdateCuenta;