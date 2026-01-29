import { AuthContext } from "@/context/AuthContext";
import { obtenerSectoresEconomicosDocumentacion } from "@/redux/DatosSolicitudAlta";
import { useContext, useEffect, useState, useMemo } from "react";
import { useDispatch } from "react-redux";

const UseGetSectorEconomicoDocumentos = () => {
    const dispatch = useDispatch();
    const { token } = useContext(AuthContext);
    const [opcionesSectorEconomicoDocumentos, setOpcionesSectorEconomicoDocumentos] = useState([])

    useEffect(() => {
        const fetchData = async (token) => {
        try {
            dispatch(obtenerSectoresEconomicosDocumentacion(token)) 
                .then(data => {
                if (data?.length > 0) {
                    setOpcionesSectorEconomicoDocumentos(data)
                } else {
                    setOpcionesSectorEconomicoDocumentos([])

                }})
                .catch(() => {
                    setOpcionesSectorEconomicoDocumentos([])
                })
        } catch (error) {
            console.log(error)
        }
        };
        if (token) {
            if(opcionesSectorEconomicoDocumentos?.length === 0){
                fetchData(token)
            }
        }
    }, [opcionesSectorEconomicoDocumentos, token]);

    const memoData = useMemo(() => opcionesSectorEconomicoDocumentos, [opcionesSectorEconomicoDocumentos]);

    return { opcionesSectorEconomicoDocumentos: memoData };
};

export default UseGetSectorEconomicoDocumentos;