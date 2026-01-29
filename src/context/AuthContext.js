// ** React Imports
import { createContext, useEffect, useRef, useState } from 'react'
import { UrlApi } from "../keys";
// ** Next Import
import { useRouter } from 'next/router'
import { auth, firestore, firebase, storage, provider, app } from '../configs/firebaseConfig'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  getAuth
} from 'firebase/auth'
import { doc, collection, addDoc, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { sendPasswordResetEmail } from 'firebase/auth';
import { loginToken } from '@/redux/token'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast';
import axios from 'axios';
import { dataEncrpt } from '@/@core/utils/data-encrypt';
import { obtenerMiCuenta } from '@/redux/Cuenta';
import moment from 'moment/moment';
import { initTourFromFirebase } from '@/redux/tourOnboarding';
// ** Defaults
const defaultProvider = {
  user: null,
  userAdmin: null,
  cuenta: null,
  usuarios: [],
  loading: true,
  setUser: () => null,
  setUserAdmin: () => null,
  setCuenta: () => null,
  setUsuarios: () => null,
  setLoading: () => Boolean,
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  loginAdmin: () => Promise.resolve(),
}
const AuthContext = createContext(defaultProvider)

const AuthProvider = ({ children }) => {
  const dispatch = useDispatch()
  const tokenSelector = useSelector(store => store.token.token)
  // ** States
  const [user, setUser] = useState(defaultProvider.user)
  const [userAdmin, setUserAdmin] = useState(defaultProvider.userAdmin)
  const [cuenta, setCuenta] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [retrieveCuenta, setRetrieveCuenta] = useState(false);
  const [loading, setLoading] = useState(defaultProvider.loading)
  const [token, setToken] = useState('')
  const [loadingAuth, setLoadingAuth] = useState(false);
  // En contexto o componente
  const bloquearUsuario = useRef(false);
  // ** Hooks
  const router = useRouter()

  useEffect(() => {
    if (Object.keys(tokenSelector).length !== 0) {
      setToken(tokenSelector.token)
    }
  }, [tokenSelector])

  useEffect(() => {
    dispatch(loginToken());
  }, []);

  useEffect(() => {
    if (user && token) {
      dispatch(obtenerMiCuenta(user?.accountid, token))
        .then(data => {
          if (data?.length > 0) {
            setCuenta(data[0])
            setRetrieveCuenta(true)
          } else {
            setCuenta([])
            setRetrieveCuenta(true)
          }
        })
        .catch(() => {
          setCuenta([])
        })
    }
  }, [user, token]);

  useEffect(() => {
    let refreshInterval;

    const refreshToken = () => {
      dispatch(loginToken());
    };

    const startRefreshTimer = () => {
      refreshInterval = setInterval(refreshToken, 1800000); // Llamada cada 30 minutos
    };

    const stopRefreshTimer = () => {
      clearInterval(refreshInterval);
    };

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // setLoading(true);
      try {
        if (bloquearUsuario.current) {
          console.log('Usuario bloqueado por tipo de acceso.');
          setLoading(false);
          return;
        }

        if (currentUser) {
          const uid = currentUser.uid;

          // Obtener el documento del usuario desde Firestore
          const usuariosCollection = collection(firestore, 'usuarios'); // Acceder a la colección
          const usuarioDoc = query(usuariosCollection, where('uid', '==', uid)); // Crear una consulta
          const querySnapshot = await getDocs(usuarioDoc);

          if (querySnapshot.empty) {
            // Usuario sin documento en Firestore
            await handleLogout();
            return;
          }

          // if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          const { correo, email, accountid, nombreUsuario, photoURL, photoPORTADA, Estado, usuarioActivo, rol, Name, tourCompletado } = userData;
          // const { correo, accountid, Name, uid, photoURL, photoPORTADA, Estado, rol, usuarioActivo } = userData;

          // 🔒 Protección: si es admin y estamos en portal de socios, cerramos sesión
          if (rol === 'Admin' && window.location.pathname !== '/admin' && window.location.pathname !== '/panel') {
            toast.error('Este usuario no tiene acceso a este portal.');
            await signOut(auth); // 🔒 No usar handleLogout para evitar efectos colaterales
            return;
          }

          if (rol === "Admin") {
            // const usuariosDoc = query(usuariosCollection); // Crear una consulta
            const querySnapshotUsuarios = await getDocs(usuariosCollection);
            const usuariosPortal = []
            if (!querySnapshotUsuarios.empty) {
              querySnapshotUsuarios.forEach(item => {
                const dataUser = item.data();
                const { nanoseconds, seconds } = item._document.createTime.timestamp
                const milliseconds = seconds * 1000 + nanoseconds / 1e6;
                let fechaCreacion = moment(milliseconds).toDate();
                
                if (dataUser.rol == undefined || !dataUser?.rol == "Admin") {
                  if (dataUser.Name != "" && dataUser.Cuit != "") {
                    usuariosPortal.push({
                      id: dataUser?.uid,
                      accountid: dataUser?.accountid,
                      photoURL: dataUser?.photoURL,
                      usuarioActivo: dataUser?.usuarioActivo,
                      nombre: dataUser?.Name,
                      correo: dataUser?.correo || dataUser?.email,
                      cuit: dataUser?.Cuit,
                      personeria: dataUser?.Personeria ? obtenerPersoneria(dataUser?.Personeria) : "",
                      estado: dataUser?.Estado ? obtenerEstado(dataUser?.Estado) : "",
                      fechaDeCreacion: moment(fechaCreacion).format("DD-MM-YYYY hh:mm:ss a"),
                      tourCompletado: dataUser?.tourCompletado || false,
                    })
                  }
                }
              })

              if (usuariosPortal?.length > 0) {
                setUsuarios(usuariosPortal)
              }

            }
            setUserAdmin({
              correo,
              rol,
              uid,
            });
          } else if (usuarioActivo == null || usuarioActivo == true) {
            setUser({
              correo: correo || email,
              accountid,
              Name,
              uid,
              photoURL,
              photoPORTADA,
              Estado,
              tourCompletado
            });
          } else { // 🚫 Usuario inactivo
            await handleLogout()
            return
          }
          // Login correcto → iniciar acciones comunes
          dispatch(loginToken()); // Dispatch de logintoken() para obtener el token
          startRefreshTimer(); // Inicia el temporizador de actualización
          dispatch(initTourFromFirebase(uid));
        } else { // Usuario no autenticado
          setUser(null);
          setToken(null);
          stopRefreshTimer(); // Detiene el temporizador de actualización si el usuario no está autenticado
        }
      } catch (error) {
        setLoading(false);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const actualizarMiPerfil = async () => {
    if (user && token) {
      await dispatch(obtenerMiCuenta(user?.accountid, token))
        .then(data => {
          if (data?.length > 0) {
            setCuenta(data[0])
            setRetrieveCuenta(true)
          } else {
            setCuenta([])
            setRetrieveCuenta(true)
          }
        })
        .catch(() => {
          setCuenta([])
        })
    }
  }

  const handleRegister = async (params) => {
    try {
      let respMail = null;
      var entidad = "accounts"
      var fetch = "<fetch mapping='logical'>" +
        "<entity name='account'>" +
        "<attribute name='name'/> " +
        "<attribute name='accountid'/> " +
        "<attribute name='new_personeria'/>" +
        "<attribute name='new_estadodelsocio'/> " +
        "<attribute name='new_nmerodedocumento'/> " +
        "<order attribute ='createdon' descending='false' />" +
        "<filter type='and'>" +
        "<condition attribute='emailaddress1' operator='eq' value='" + params.email + "' />" +
        "<condition attribute='statecode' operator='eq' value='0' />" +
        "</filter>" +
        "</entity>" +
        "</fetch>";

      var Personeria = ''
      var accountid = ''
      var personeria = ''
      var name = ''
      var estado = ''
      var cuit = ''
      var usuarioActivo = true

      try {
        respMail = await axios.post(
          `${UrlApi}api/consultafetch`,
          {
            entidad: entidad,
            fetch: fetch,
          },
          {
            headers: {
              Authorization: `Bearer ${tokenSelector.token}`,
            },
          }
        );
      } catch (error) {
        throw error
      }
      
      if (respMail && respMail?.data.length > 0) {
        // if (respMail.data.length == 0) {
        //   reject('No existe una cuenta con ese correo en nuestro sistema')
        //   return
        // }
        accountid = respMail.data[0].accountid;
        personeria = respMail.data[0].new_personeria
        name = respMail.data[0].name
        estado = respMail.data[0].new_estadodelsocio
        cuit = respMail.data[0].new_nmerodedocumento

        if (personeria === 100000000) {
          Personeria = 'J'
        } else {
          Personeria = 'F'
        }
        // Crea un nuevo usuario en Firebase con correo y contraseña
        const response = await createUserWithEmailAndPassword(auth, params.email, params.password);
        const uid = response.user.uid;

        // Guarda datos en el local storage
        window.localStorage.setItem('userData', dataEncrpt(JSON.stringify(response.user)));
        // Agrega un registro en la colección 'usuarios' en Firestore
        const usersCollection = collection(firestore, 'usuarios'); // Utiliza la función collection de firestore
        await addDoc(usersCollection, {
          correo: params.email,
          uid: uid,
          accountid: accountid,
          Personeria: Personeria,
          Name: name,
          Estado: estado,
          Cuit: cuit,
          usuarioActivo: usuarioActivo,
          tourCompletado: false
        });

        router.replace('/'); // Redirige al usuario a la página principal
      } else {
        toast.error('No existe una cuenta con ese correo en nuestro sistema.', {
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
    } catch (error) {
      throw error;
    }
  };

  const handleLogin = async (params) => {
    try {
      setLoadingAuth(true);
      const response = await signInWithEmailAndPassword(auth, params.email, params.password);
      if (params.recordar) {
        window.localStorage.setItem('userData', dataEncrpt(JSON.stringify(response.user)));
      }
      const uid = response.user.uid;
      const usuariosCollection = collection(firestore, 'usuarios'); // Acceder a la colección
      const usuarioDoc = query(usuariosCollection, where('uid', '==', uid)); // Crear una consulta
      const querySnapshot = await getDocs(usuarioDoc);
      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        const { correo, accountid, Name, uid, photoURL, photoPORTADA, Estado, tourCompletado } = userData;
        setUser({
          correo,
          accountid,
          Name,
          uid,
          photoURL,
          photoPORTADA,
          Estado,
          tourCompletado
        });
      }
      setTimeout(() => {
        setLoadingAuth(false);
        router.replace('/');
      }, 2500);
      return {
        success: true
      }
    } catch (error) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || 'auth/invalid-login-credentials') {
        let message = error.message
        if (
          error.code === "auth/user-not-found" ||
          error.code === "auth/wrong-password" ||
          error.code === "auth/invalid-login-credentials"
        ) {
          message = "El correo electrónico o la contraseña no son válidos"
        }
        setLoadingAuth(false);
        return {
          success: false,
          error: {
            code: error.code || "unknown",
            message,
          },
        }
      } else {
        setLoadingAuth(false);
        return {
          success: false,
          error: {
            code: error.code || "unknown",
            message,
          },
        }
      }
    }
  };

  const handleLoginAdmin = async (params) => {
    try {
      bloquearUsuario.current = true; // 🚫 Flag para bloquear onAuthStateChanged
      const response = await signInWithEmailAndPassword(auth, params.email, params.password);
      const user = response.user;
      const uid = user.uid;

      // Buscar al usuario en la colección 'usuarios'
      const usuariosCollection = collection(firestore, 'usuarios');
      const q = query(usuariosCollection, where('uid', '==', uid));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast.error('El usuario no está registrado en la base de datos.');
        await handleLogout();
        return;
      }

      const userData = querySnapshot.docs[0].data();
      const { correo, rol } = userData;

      // Verificación de rol
      if (rol !== 'Admin') {
        toast.error('El usuario ingresado no es administrador.', {
          theme: "dark",
          position: "top-center",
          autoClose: 1500
        });
        await handleLogout();
        return;
      }

      bloquearUsuario.current = false; // 🚫 Flag para bloquear onAuthStateChanged

      // Guardar en localStorage (si querés encriptado)
      window.localStorage.setItem('userDataAdm', dataEncrpt(JSON.stringify(user)));

      setUserAdmin({
        correo,
        rol,
        uid
      });

      // Obtener todos los usuarios del sistema
      const allUsersSnapshot = await getDocs(usuariosCollection);
      const usuariosPortal = [];

      allUsersSnapshot.forEach(doc => {
        const dataUser = doc.data();
        const { nanoseconds, seconds } = doc._document.createTime.timestamp;
        const milliseconds = seconds * 1000 + nanoseconds / 1e6;
        const fechaCreacion = moment(milliseconds).toDate();

        if (dataUser.rol == undefined || !dataUser?.rol == "Admin") {
          if (dataUser.Name != "" && dataUser.Cuit != "") {
            usuariosPortal.push({
              id: dataUser?.uid,
              accountid: dataUser?.accountid,
              photoURL: dataUser?.photoURL,
              usuarioActivo: dataUser?.usuarioActivo,
              nombre: dataUser?.Name,
              correo: dataUser?.correo || dataUser?.email,
              cuit: dataUser?.Cuit,
              personeria: dataUser?.Personeria ? obtenerPersoneria(dataUser?.Personeria) : "",
              estado: dataUser?.Estado ? obtenerEstado(dataUser?.Estado) : "",
              fechaDeCreacion: moment(fechaCreacion).format("DD-MM-YYYY hh:mm:ss a")
            });
          }
        }
      });

      if (usuariosPortal.length > 0) {
        setUsuarios(usuariosPortal);
      }

      router.replace('/panel');

    } catch (error) {
      const authErrors = [
        'auth/user-not-found',
        'auth/wrong-password',
        'auth/invalid-login-credentials'
      ];

      if (authErrors.includes(error.code)) {
        toast.error('El correo electrónico o la contraseña no son válidos', {
          theme: "dark",
          position: "top-center",
          autoClose: 1500,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      } else {
        toast.error(`Error: ${error.code}`, {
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
  }

  const handleForgotPassword = async (email) => {
    try {
      // Envia un correo electrónico de recuperación de contraseña
      await sendPasswordResetEmail(auth, email);
      // Puedes mostrar un mensaje al usuario indicando que se ha enviado un correo electrónico de recuperación de contraseña
      // console.log('Se ha enviado un correo electrónico de recuperación de contraseña.');
    } catch (error) {
      const { code } = error;

      // Errores comunes
      const errors = {
        'auth/user-not-found': 'No encontramos un usuario con ese correo.',
        'auth/invalid-email': 'El correo electrónico ingresado no es válido.',
        'auth/too-many-requests': 'Has intentado demasiadas veces. Intenta más tarde.'
      };

      toast.error(errors[code] || `Error: ${code}`, {
        theme: 'dark',
        position: 'top-center',
        autoClose: 2000
      });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);

      // Limpiar estado de usuario si estás usando contexto
      setUser(null);
      setUserAdmin(null);

      // Limpiar cualquier info del localStorage
      window.localStorage.removeItem('userData');
      window.localStorage.removeItem('userDataAdm');

      // Redirigir al login
      router.replace('/login');
    } catch (error) {
      toast.error('Error al cerrar sesión.');
    }
  };

  const actualizarFotoPerfil = async (imgEditada) => {
    // Mostrar una notificación de carga
    const toastLoading = toast.loading('Cargando...');

    try {
      // Referencia a Storage
      const storageRef = ref(storage, `${user.uid}/foto perfil`);

      // Subir la imagen editada a Storage
      await uploadBytes(storageRef, imgEditada);

      // Obtener la URL directa de la imagen
      const imgURL = await getDownloadURL(storageRef);

      if (user.uid) {
        // Referencia a Firestore
        const usuariosRef = collection(firestore, 'usuarios');
        const userQuery = query(usuariosRef, where('uid', '==', user.uid));
        const querySnapshot = await getDocs(userQuery);

        if (querySnapshot.docs.length > 0) {
          const userDoc = querySnapshot.docs[0];
          const userRef = doc(usuariosRef, userDoc.id);

          // Actualizar la propiedad 'photoURL' en Firestore
          await updateDoc(userRef, { photoURL: imgURL });

          // Actualizar solo la propiedad photoURL en el estado del componente
          setUser((prevUser) => ({
            ...prevUser,
            photoURL: imgURL,
          }));
          toast.dismiss(toastLoading);
          // Mostrar una notificación de éxito
          toast.success('Tu foto se ha cargado correctamente.');
        } else {
          // Mostrar una notificación de error
          toast.error("Usuario no encontrado.");
        }
      } else {
        // Mostrar una notificación de error
        toast.error("UID de usuario no definido.");
      }
    } catch (error) {
      // Mostrar una notificación de error en caso de excepción
      console.error(error);
      toast.error("Error al actualizar la foto de perfil");
    }
  };

  const actualizarFotoPortada = async (imgEditada) => {
    // Referencia a Storage
    const storageRef = ref(storage, `${user.uid}/foto portada`);
    const toastLoading = toast.loading('Cargando...');
    // Subir la imagen editada a Storage
    await uploadBytes(storageRef, imgEditada);

    // Obtener la URL directa de la imagen
    const imgURL = await getDownloadURL(storageRef);

    // Asegúrate de que user.uid tenga un valor definido
    if (user.uid) {
      // Referencia a Firestore
      const usuariosRef = collection(firestore, 'usuarios');
      const userQuery = query(usuariosRef, where('uid', '==', user.uid));
      const querySnapshot = await getDocs(userQuery);

      if (querySnapshot.docs.length > 0) {
        const userDoc = querySnapshot.docs[0];
        const userRef = doc(usuariosRef, userDoc.id);

        // Actualizar la propiedad 'photoURL' en Firestore
        await updateDoc(userRef, { photoPORTADA: imgURL });

        // Actualizar solo la propiedad photoURL en el estado del componente
        setUser((prevUser) => ({
          ...prevUser,
          photoPORTADA: imgURL,
        }));

        toast.dismiss(toastLoading);
        toast.success('Tu foto se ha cargado correctamente.');
      } else {
        toast.error("Usuario no encontrado.");
      }
    } else {
      toast.error("UID de usuario no definido.");
    }
  }

  const ActivarUsuario = async (uid) => {
    const usuariosRef = collection(firestore, 'usuarios');
    const userQuery = query(usuariosRef, where('uid', '==', uid));
    const querySnapshot = await getDocs(userQuery);

    if (querySnapshot.docs.length > 0) {
      const userDoc = querySnapshot.docs[0];
      const userRef = doc(usuariosRef, userDoc.id);
      // Actualizar la propiedad 'photoURL' en Firestore
      await updateDoc(userRef, { usuarioActivo: true })
    }
  }

  const DesactivarUsuario = async (uid) => {
    const usuariosRef = collection(firestore, 'usuarios');
    const userQuery = query(usuariosRef, where('uid', '==', uid));
    const querySnapshot = await getDocs(userQuery);

    if (querySnapshot.docs.length > 0) {
      const userDoc = querySnapshot.docs[0];
      const userRef = doc(usuariosRef, userDoc.id);
      // Actualizar la propiedad 'photoURL' en Firestore
      await updateDoc(userRef, { usuarioActivo: false })
    }
  }

  const obtenerPersoneria = (valor) => {
    let resultado = ""
    switch (valor) {
      case "J":
        resultado = "Jurídica"
        break;
      case "F":
        resultado = "Física"
        break;
      default:
        resultado = "Jurídica"
        break;
    }
    return resultado
  }

  const estadoSocio = [
    { value: "100000000", label: "Activo" },
    { value: "100000002", label: "Inicial" },
    { value: "100000003", label: "En Análisis de Riesgo" },
    { value: "100000001", label: "Alta Pendiente" },
    { value: "100000006", label: "Pendiente de firma" },
  ]

  const obtenerEstado = (valor) => {
    let resultado = ""
    switch (valor?.toString()) {
      case "100000000":
        resultado = "Activo"
        break;
      case "100000002":
        resultado = "Inicial"
        break;
      case "100000003":
        resultado = "En Análisis de Riesgo"
        break;
      case "100000001":
        resultado = "Alta Pendiente"
        break;
      case "100000006":
        resultado = "Pendiente de firma"
        break;
      default:
        resultado = "En Proceso de Onboarding"
        break;
    }
    return resultado
  }

  const ActualizarUsuarios = async (uid, activo) => {
    let usuariosAux = usuarios
    let objIndex = usuariosAux.findIndex(obj => obj.id == uid);
    usuariosAux[objIndex].usuarioActivo = activo
    setUsuarios(usuariosAux)
  }

  const values = {
    user,
    userAdmin,
    usuarios,
    cuenta,
    retrieveCuenta,
    loading,
    token, // Agregamos el token aquí
    setUser,
    setUserAdmin,
    setLoading,
    login: handleLogin,
    logout: handleLogout,
    loginAdmin: handleLoginAdmin,
    register: handleRegister,
    forgotPassword: handleForgotPassword,
    actualizarPerfil: actualizarMiPerfil,
    actualizarFotoPerfil,
    actualizarFotoPortada,
    activarUsuario: ActivarUsuario,
    desactivarUsuario: DesactivarUsuario,
    actualizarUsuarios: ActualizarUsuarios
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
