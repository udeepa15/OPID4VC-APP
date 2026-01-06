import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CredentialOffer, IssuerMetadata, TokenResponse } from '../types/issuance';

interface IssuanceState {
  currentOffer: CredentialOffer | null;
  issuerMetadata: IssuerMetadata | null;
  tokenResponse: TokenResponse | null;
  pkceVerifier: string | null;
  authState: string | null;
  loading: boolean;
  error: string | null;
  step: 'idle' | 'offer' | 'auth' | 'token' | 'credential' | 'complete';
}

const initialState: IssuanceState = {
  currentOffer: null,
  issuerMetadata: null,
  tokenResponse: null,
  pkceVerifier: null,
  authState: null,
  loading: false,
  error: null,
  step: 'idle',
};

const issuanceSlice = createSlice({
  name: 'issuance',
  initialState,
  reducers: {
    setOffer(state, action: PayloadAction<CredentialOffer>) {
      state.currentOffer = action.payload;
      state.step = 'offer';
      state.error = null;
    },
    setIssuerMetadata(state, action: PayloadAction<IssuerMetadata>) {
      state.issuerMetadata = action.payload;
    },
    setTokenResponse(state, action: PayloadAction<TokenResponse>) {
      state.tokenResponse = action.payload;
      state.step = 'token';
    },
    setPkceVerifier(state, action: PayloadAction<string>) {
      state.pkceVerifier = action.payload;
    },
    setAuthState(state, action: PayloadAction<string>) {
      state.authState = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
      state.loading = false;
    },
    setStep(state, action: PayloadAction<IssuanceState['step']>) {
      state.step = action.payload;
    },
    resetIssuance(state) {
      return initialState;
    },
  },
});

export const {
  setOffer,
  setIssuerMetadata,
  setTokenResponse,
  setPkceVerifier,
  setAuthState,
  setLoading,
  setError,
  setStep,
  resetIssuance,
} = issuanceSlice.actions;

export default issuanceSlice.reducer;
