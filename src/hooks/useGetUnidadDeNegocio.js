import { AuthContext } from "@/context/AuthContext";
import { useContext, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { obtenerLineasXUN } from "@/redux/UnidadDeNegocio";

const useGetUnidadDeNegocio = () => {
  const dispatch = useDispatch();
  const { token } = useContext(AuthContext);
  const mostrarLineas = useSelector(
    (store) => store.unidadesNegocio.mostrarLineas
  );
  const mostrarLineasPortal = useSelector(
    (store) => store.unidadesNegocio.mostrarLineasPortal
  );
  const retrieveUnidad = useSelector(
    (store) => store.unidadesNegocio.retrieveUnidad
  );
  const [lineasActivas, setLineasActivas] = useState(null);
  const [loadingMostrarLineas, setLoadingMostrarLineas] = useState(false);
  const [isReadyUN, setIsReadyUN] = useState(false);

  useEffect(() => {
    const fetchData = async (token) => {
      dispatch(obtenerLineasXUN(token)).then((data) => {
        if (data) {
          setLineasActivas(data);
          setLoadingMostrarLineas(true);
        } else {
          setLineasActivas(false);
          setLoadingMostrarLineas(true);
        }
        setIsReadyUN(true);
      });
    };
    if (token) {
      if (lineasActivas == null) {
        fetchData(token);
      }
    }
  }, [lineasActivas, token, dispatch]);

  const memoData = useMemo(() => lineasActivas, [lineasActivas]);

  return { lineasActivas: memoData, loadingMostrarLineas, isReadyUN };
};

export default useGetUnidadDeNegocio;
