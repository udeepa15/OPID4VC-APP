import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { StoredCredential } from '../types/credential';
import * as CredentialStore from '../services/storage/CredentialStore';

interface CredentialState {
  credentials: StoredCredential[];
  loading: boolean;
  error: string | null;
}

const initialState: CredentialState = {
  credentials: [],
  loading: false,
  error: null,
};

// Async thunks
export const loadCredentials = createAsyncThunk(
  'credentials/load',
  async () => {
    return await CredentialStore.getAllCredentials();
  },
);

export const addCredential = createAsyncThunk(
  'credentials/add',
  async (credential: StoredCredential) => {
    await CredentialStore.storeCredential(credential);
    return credential;
  },
);

export const removeCredential = createAsyncThunk(
  'credentials/remove',
  async (id: string) => {
    await CredentialStore.deleteCredential(id);
    return id;
  },
);

export const clearCredentials = createAsyncThunk(
  'credentials/clear',
  async () => {
    await CredentialStore.clearAllCredentials();
  },
);

const credentialSlice = createSlice({
  name: 'credentials',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // Load credentials
      .addCase(loadCredentials.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadCredentials.fulfilled, (state, action) => {
        state.loading = false;
        state.credentials = action.payload;
      })
      .addCase(loadCredentials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load credentials';
      })
      // Add credential
      .addCase(addCredential.fulfilled, (state, action) => {
        state.credentials.push(action.payload);
      })
      // Remove credential
      .addCase(removeCredential.fulfilled, (state, action) => {
        state.credentials = state.credentials.filter(c => c.id !== action.payload);
      })
      // Clear credentials
      .addCase(clearCredentials.fulfilled, state => {
        state.credentials = [];
      });
  },
});

export default credentialSlice.reducer;
