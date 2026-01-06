import axios from 'axios';
import { TokenResponse } from '../../types/issuance';

/**
 * Exchange authorization code for tokens
 */
export async function exchangeAuthorizationCode(
  tokenEndpoint: string,
  params: {
    code: string;
    clientId: string;
    redirectUri: string;
    codeVerifier: string;
  },
): Promise<TokenResponse> {
  try {
    const formData = new URLSearchParams({
      grant_type: 'authorization_code',
      code: params.code,
      client_id: params.clientId,
      redirect_uri: params.redirectUri,
      code_verifier: params.codeVerifier,
    });

    const response = await axios.post(tokenEndpoint, formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error exchanging authorization code:', error);
    throw new Error('Failed to exchange authorization code');
  }
}

/**
 * Exchange pre-authorized code for tokens
 */
export async function exchangePreAuthorizedCode(
  tokenEndpoint: string,
  params: {
    preAuthorizedCode: string;
    txCode?: string;
    clientId?: string;
  },
): Promise<TokenResponse> {
  try {
    const formData = new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:pre-authorized_code',
      'pre-authorized_code': params.preAuthorizedCode,
    });

    if (params.txCode) {
      formData.append('tx_code', params.txCode);
    }

    if (params.clientId) {
      formData.append('client_id', params.clientId);
    }

    const response = await axios.post(tokenEndpoint, formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error exchanging pre-authorized code:', error);
    throw new Error('Failed to exchange pre-authorized code');
  }
}

/**
 * Fetch nonce from nonce endpoint (if supported)
 */
export async function fetchNonce(
  nonceEndpoint: string,
  accessToken: string,
): Promise<string> {
  try {
    const response = await axios.post(
      nonceEndpoint,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    return response.data.c_nonce;
  } catch (error) {
    console.error('Error fetching nonce:', error);
    throw new Error('Failed to fetch nonce');
  }
}
