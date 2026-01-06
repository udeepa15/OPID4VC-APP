/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate credential offer
 */
export function validateCredentialOffer(offer: any): boolean {
  if (!offer || typeof offer !== 'object') {
    return false;
  }

  if (typeof offer.credential_issuer !== 'string') {
    return false;
  }

  if (!Array.isArray(offer.credential_configuration_ids)) {
    return false;
  }

  return true;
}

/**
 * Validate authorization request
 */
export function validateAuthorizationRequest(request: any): boolean {
  if (!request || typeof request !== 'object') {
    return false;
  }

  if (typeof request.client_id !== 'string') {
    return false;
  }

  if (typeof request.response_type !== 'string') {
    return false;
  }

  if (typeof request.nonce !== 'string') {
    return false;
  }

  return true;
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}
