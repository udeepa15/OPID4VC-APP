import { configureStore } from '@reduxjs/toolkit';
import credentialReducer from './credentialSlice';
import issuanceReducer from './issuanceSlice';
import presentationReducer from './presentationSlice';

export const store = configureStore({
  reducer: {
    credentials: credentialReducer,
    issuance: issuanceReducer,
    presentation: presentationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
