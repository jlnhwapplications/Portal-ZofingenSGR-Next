import {
  collection,
  query,
  where,
  getDocs,
  updateDoc
} from "firebase/firestore";
import { firestore } from "@/configs/firebaseConfig";

const dataInicial = {
  loading: false,
  run: false,      // controla si Joyride se ejecuta
  hasSeen: false,  // el usuario ya lo completó alguna vez
  error: null,
};

const TOUR_LOADING = "TOUR_LOADING";
const TOUR_SET_STATE = "TOUR_SET_STATE";
const TOUR_START = "TOUR_START";
const TOUR_STOP = "TOUR_STOP";
const TOUR_MARK_SEEN = "TOUR_MARK_SEEN";

// Reducer
export default function tourOnboardingReducer(state = dataInicial, action) {
  switch (action.type) {
    case TOUR_LOADING:
      return { ...state, loading: true, error: null };
    case TOUR_SET_STATE:
      return {
        ...state,
        loading: false,
        hasSeen: action.payload.hasSeen,
        run: action.payload.autoRun, // true solo si queremos que arranque solo
        error: null,
      };
    case TOUR_START:
      return { ...state, run: true };
    case TOUR_STOP:
      return { ...state, run: false };
    case TOUR_MARK_SEEN:
      return { ...state, hasSeen: true, run: false };
    default:
      return state;
  }
}

// ACTIONS SENCILLAS
export const startTourManual = () => ({ type: TOUR_START });
export const stopTour = () => ({ type: TOUR_STOP });

// THUNK: lee de Firestore si el usuario ya vio el tour
export const initTourFromFirebase = (uid) => async (dispatch) => {
  try {
    dispatch({ type: TOUR_LOADING });

    const usuariosRef = collection(firestore, "usuarios");
    const q = query(usuariosRef, where("uid", "==", uid));
    const snap = await getDocs(q);

    let hasSeen = false;

    if (!snap.empty) {
      const data = snap.docs[0].data();
      hasSeen = !!data.tourCompletado;  // si no existe ⇒ undefined ⇒ false
    }

    dispatch({
      type: TOUR_SET_STATE,
      payload: {
        hasSeen,
        autoRun: !hasSeen, // si nunca lo vio => arrancar automáticamente
      },
    });
  } catch (error) {
    console.error("Error leyendo estado del tour:", error);
    // si falla, por defecto mostramos el tour
    dispatch({
      type: TOUR_SET_STATE,
      payload: {
        hasSeen: false,
        autoRun: true,
      },
    });
  }
};

// THUNK: marcar tour como completado en Redux + Firestore
export const markTourAsSeen = (uid) => async (dispatch) => {
  dispatch({ type: TOUR_MARK_SEEN });

  try {
    const usuariosRef = collection(firestore, "usuarios");
    const q = query(usuariosRef, where("uid", "==", uid));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const userDoc = snap.docs[0];
      await updateDoc(userDoc.ref, { tourCompletado: true }); // 👈 lo crea si no estaba
    }
  } catch (error) {
    console.error("Error actualizando tourCompletado:", error);
    // no pasa nada grave, ya lo marcamos en Redux
  }
};
