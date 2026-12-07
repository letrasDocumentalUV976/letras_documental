import { combineReducers, configureStore } from "@reduxjs/toolkit";

import { logout, v1Reducers } from "@/store";

const appReducer = combineReducers(v1Reducers);

const rootReducer: typeof appReducer = (state, action) => {
  if (action.type === logout.type) {
    // Libros y películas son el catálogo público: se conservan al cerrar
    // sesión para no volver a descargarlos. El resto del estado se reinicia.
    state = state && { booksV1: state.booksV1, moviesV1: state.moviesV1 };
  }
  return appReducer(state, action);
};

export default configureStore({
  reducer: rootReducer,
});
