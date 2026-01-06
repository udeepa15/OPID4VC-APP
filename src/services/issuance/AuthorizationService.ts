import { Linking } from 'react-native';
import {
  generateCodeVerifier,
  generateCodeChallenge,
  generateState,
} from '../../crypto/jwt';
import { PKCEParams } from '../../types/issuance';

/**
 * Build authorization request URL
 */
export async function buildAuthorizationUrl(
  authorizationEndpoint: string,
  params: {
    clientId: string;
    redirectUri: string;
    scope?: string;
    issuerState?: string;
    authorizationDetails?: any;
  },
): Promise<{ url: string; pkce: PKCEParams; state: string }> {
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const state = generateState();

  const urlParams = new URLSearchParams({
    response_type: 'code',
    client_id: params.clientId,
    redirect_uri: params.redirectUri,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state,
  });

  if (params.scope) {
    urlParams.append('scope', params.scope);
  }

  if (params.issuerState) {
    urlParams.append('issuer_state', params.issuerState);
  }

  if (params.authorizationDetails) {
    urlParams.append(
      'authorization_details',
      JSON.stringify(params.authorizationDetails),
    );
  }

  const url = `${authorizationEndpoint}?${urlParams.toString()}`;

  return {
    url,
    pkce: { codeVerifier, codeChallenge },
    state,
  };
}

/**
 * Open authorization URL in browser
 */
export async function openAuthorizationUrl(url: string): Promise<void> {
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    throw new Error('Cannot open authorization URL');
  }
}

/**
 * Parse authorization callback
 */
export function parseAuthorizationCallback(
  url: string,
): { code?: string; state?: string; error?: string } {
  try {
    const urlObj = new URL(url);
    const params = new URLSearchParams(urlObj.search || urlObj.hash.substring(1));

    return {
      code: params.get('code') || undefined,
      state: params.get('state') || undefined,
      error: params.get('error') || undefined,
    };
  } catch (error) {
    console.error('Error parsing authorization callback:', error);
    return {};
  }
}
