import axios from 'axios';
import { AuthorizationRequest } from '../../types/presentation';
import { decodeJwt } from '../../crypto/jwt';

/**
 * Parse authorization request URI
 */
export function parseAuthorizationRequestUri(uri: string): {
  request?: AuthorizationRequest;
  requestUri?: string;
} {
  try {
    const url = new URL(uri);
    const params = new URLSearchParams(url.search || url.hash.substring(1));

    const request = params.get('request');
    const requestUri = params.get('request_uri');

    if (request) {
      // JWT request object
      const decoded = decodeJwt(request);
      return { request: decoded };
    } else if (requestUri) {
      // Request by reference
      return { requestUri };
    } else {
      // Request parameters directly in URL
      const authRequest: AuthorizationRequest = {
        client_id: params.get('client_id') || '',
        response_type: params.get('response_type') || '',
        response_mode: params.get('response_mode') as any,
        response_uri: params.get('response_uri') || undefined,
        nonce: params.get('nonce') || '',
        state: params.get('state') || undefined,
      };

      const dcqlQuery = params.get('dcql_query');
      if (dcqlQuery) {
        authRequest.dcql_query = JSON.parse(decodeURIComponent(dcqlQuery));
      }

      const clientMetadata = params.get('client_metadata');
      if (clientMetadata) {
        authRequest.client_metadata = JSON.parse(
          decodeURIComponent(clientMetadata),
        );
      }

      return { request: authRequest };
    }
  } catch (error) {
    console.error('Error parsing authorization request URI:', error);
    throw new Error('Failed to parse authorization request');
  }
}

/**
 * Fetch request object from URI
 */
export async function fetchRequestObject(
  uri: string,
): Promise<AuthorizationRequest> {
  try {
    const response = await axios.get(uri);
    
    if (typeof response.data === 'string') {
      // JWT request object
      return decodeJwt(response.data);
    }
    
    return response.data;
  } catch (error) {
    console.error('Error fetching request object:', error);
    throw new Error('Failed to fetch request object');
  }
}

/**
 * Validate authorization request
 */
export function validateAuthorizationRequest(
  request: any,
): request is AuthorizationRequest {
  return (
    request &&
    typeof request.client_id === 'string' &&
    typeof request.response_type === 'string' &&
    typeof request.nonce === 'string'
  );
}
