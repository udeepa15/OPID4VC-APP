import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthorizationRequest, MatchedCredential } from '../types/presentation';

interface PresentationState {
  currentRequest: AuthorizationRequest | null;
  matchedCredentials: MatchedCredential[];
  selectedCredentials: string[];
  loading: boolean;
  error: string | null;
  step: 'idle' | 'request' | 'selection' | 'presentation' | 'complete';
}

const initialState: PresentationState = {
  currentRequest: null,
  matchedCredentials: [],
  selectedCredentials: [],
  loading: false,
  error: null,
  step: 'idle',
};

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    setRequest(state, action: PayloadAction<AuthorizationRequest>) {
      state.currentRequest = action.payload;
      state.step = 'request';
      state.error = null;
    },
    setMatchedCredentials(state, action: PayloadAction<MatchedCredential[]>) {
      state.matchedCredentials = action.payload;
      state.step = 'selection';
    },
    toggleCredentialSelection(state, action: PayloadAction<string>) {
      const id = action.payload;
      const index = state.selectedCredentials.indexOf(id);
      
      if (index > -1) {
        state.selectedCredentials.splice(index, 1);
      } else {
        state.selectedCredentials.push(id);
      }
    },
    setSelectedCredentials(state, action: PayloadAction<string[]>) {
      state.selectedCredentials = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
      state.loading = false;
    },
    setStep(state, action: PayloadAction<PresentationState['step']>) {
      state.step = action.payload;
    },
    resetPresentation(state) {
      return initialState;
    },
  },
});

export const {
  setRequest,
  setMatchedCredentials,
  toggleCredentialSelection,
  setSelectedCredentials,
  setLoading,
  setError,
  setStep,
  resetPresentation,
} = presentationSlice.actions;

export default presentationSlice.reducer;
