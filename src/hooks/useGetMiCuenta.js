import { AuthContext } from "@/context/AuthContext";
import { useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { obtenerCuenta } from '@/redux/Cuenta'

const UseGetMiCuenta = () => {
    const dispatch = useDispatch();
    const { token, user } = useContext(AuthContext);
    const cuentaSelector = useSelector(store => store.cuenta.cuenta)
    const retrieveCuenta = useSelector(store => store.cuenta.retrieveCuenta)
    const [loadingCuenta, setLoadingCuenta] = useState(false)
    const [cuenta, setCuenta] = useState(null)

    useEffect(() => {
        if (token && user?.accountid) {
            dispatch(obtenerCuenta(user?.accountid, token))
        }
    }, [token, user?.accountid, dispatch]);

    useEffect(() => {
        try {
            if (Object.keys(cuentaSelector)?.length > 0) {
                setCuenta(cuentaSelector)
                setLoadingCuenta(false)
            }else if(retrieveCuenta){
                setLoadingCuenta(false)
            }
        } catch (err) {
            // console.log(err)
        }
    }, [cuentaSelector, retrieveCuenta]);

    return { cuenta, loadingCuenta };
};

export default UseGetMiCuenta;