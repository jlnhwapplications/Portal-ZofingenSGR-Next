import { AuthContext } from "@/context/AuthContext";
import { useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { obtenerProvincias } from "@/redux/Cuenta";

const UseGetProvincias = () => {
  const dispatch = useDispatch();
  const { token } = useContext(AuthContext);
  const provinciasSelector = useSelector((store) => store.cuenta.provincias);
  const [opcionesProvincias, setOpcionesProvincias] = useState([]);

  useEffect(() => {
    const fetchData = async (token) => {
      try {
        dispatch(obtenerProvincias(token))
          .then((data) => {
            if (data?.length > 0) {
              var opciones = [];
              data.forEach((prov) => {
                var provincia = {
                  value: prov.new_provinciaid,
                  label: prov.new_name,
                };
                opciones.push(provincia);
              });
              //ordeno alfabeticamente
              opciones.sort(function (a, b) {
                if (a.label < b.label) {
                  return -1;
                }
                if (a.label > b.label) {
                  return 1;
                }
                return 0;
              });
              setOpcionesProvincias(opciones);
            } else {
              setOpcionesProvincias([]);
            }
          })
          .catch(() => {
            setOpcionesProvincias([]);
          });
      } catch (error) {
        console.log(error);
      }
    };
    if (token) {
      if (opcionesProvincias?.length === 0) {
        fetchData(token);
      }
    }
  }, [opcionesProvincias, token]);

  return { opcionesProvincias };
};

export default UseGetProvincias;
