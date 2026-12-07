import { combineReducers, configureStore } from "@reduxjs/toolkit";

import { catalogApi, logout, v1Reducers } from "@/store";

const appReducer = combineReducers({
  ...v1Reducers,
  [catalogApi.reducerPath]: catalogApi.reducer,
});

const rootReducer: typeof appReducer = (state, action) => {
  if (action.type === logout.type) {
    // La caché de RTK Query se conserva: reiniciarla a mano deja colgadas las
    // consultas activas, y el catálogo es público.
    state = state && { [catalogApi.reducerPath]: state[catalogApi.reducerPath] };
  }
  return appReducer(state, action);
};

export default configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(catalogApi.middleware),
});
