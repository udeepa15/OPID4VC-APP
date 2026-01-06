import axios from 'axios';
import { IssuerMetadata, AuthServerMetadata } from '../../types/issuance';

/**
 * Fetch issuer metadata from well-known endpoint
 */
export async function fetchIssuerMetadata(
  issuerUrl: string,
): Promise<IssuerMetadata> {
  try {
    const url = `${issuerUrl}/.well-known/openid-credential-issuer`;
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching issuer metadata:', error);
    throw new Error('Failed to fetch issuer metadata');
  }
}

/**
 * Fetch authorization server metadata
 */
export async function fetchAuthServerMetadata(
  authServerUrl: string,
): Promise<AuthServerMetadata> {
  try {
    const url = `${authServerUrl}/.well-known/oauth-authorization-server`;
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching auth server metadata:', error);
    throw new Error('Failed to fetch authorization server metadata');
  }
}

/**
 * Fetch credential offer from URI
 */
export async function fetchCredentialOffer(uri: string): Promise<any> {
  try {
    const response = await axios.get(uri);
    return response.data;
  } catch (error) {
    console.error('Error fetching credential offer:', error);
    throw new Error('Failed to fetch credential offer');
  }
}
