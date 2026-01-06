import { decodeJwt } from './jwt';

export interface SDJWTComponents {
  issuerJwt: string;
  disclosures: string[];
  keyBindingJwt?: string;
}

/**
 * Parse an SD-JWT credential
 */
export function parseSDJWT(sdjwt: string): SDJWTComponents {
  const parts = sdjwt.split('~');
  
  const issuerJwt = parts[0];
  const disclosures: string[] = [];
  let keyBindingJwt: string | undefined;

  for (let i = 1; i < parts.length; i++) {
    if (parts[i] === '') continue;
    
    // Last non-empty part might be KB-JWT
    if (i === parts.length - 1 && parts[i].includes('.')) {
      keyBindingJwt = parts[i];
    } else if (parts[i]) {
      disclosures.push(parts[i]);
    }
  }

  return { issuerJwt, disclosures, keyBindingJwt };
}

/**
 * Decode a disclosure
 */
export function decodeDisclosure(disclosure: string): [string, string, any] {
  try {
    const decoded = Buffer.from(disclosure, 'base64url').toString('utf-8');
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Failed to decode disclosure:', error);
    throw error;
  }
}

/**
 * Get all disclosed claims from SD-JWT
 */
export function getDisclosedClaims(sdjwt: string): Record<string, any> {
  const { issuerJwt, disclosures } = parseSDJWT(sdjwt);
  const payload = decodeJwt(issuerJwt);
  
  const claims: Record<string, any> = { ...payload };
  
  // Process disclosures
  for (const disclosure of disclosures) {
    try {
      const [salt, claimName, claimValue] = decodeDisclosure(disclosure);
      claims[claimName] = claimValue;
    } catch (error) {
      console.error('Error processing disclosure:', error);
    }
  }

  // Remove _sd and _sd_alg fields
  delete claims._sd;
  delete claims._sd_alg;

  return claims;
}

/**
 * Create selective disclosure for presentation
 */
export function createSelectiveDisclosure(
  sdjwt: string,
  requestedClaims: string[],
): string {
  const { issuerJwt, disclosures } = parseSDJWT(sdjwt);
  
  // Filter disclosures based on requested claims
  const selectedDisclosures: string[] = [];
  
  for (const disclosure of disclosures) {
    try {
      const [salt, claimName, claimValue] = decodeDisclosure(disclosure);
      if (requestedClaims.includes(claimName)) {
        selectedDisclosures.push(disclosure);
      }
    } catch (error) {
      console.error('Error processing disclosure:', error);
    }
  }

  // Reconstruct SD-JWT with selected disclosures
  return [issuerJwt, ...selectedDisclosures, ''].join('~');
}

/**
 * Add key binding JWT to SD-JWT
 */
export function addKeyBindingJwt(
  sdjwt: string,
  keyBindingJwt: string,
): string {
  // Remove existing key binding if present
  const parts = sdjwt.split('~');
  const lastPart = parts[parts.length - 1];
  
  if (lastPart && lastPart.includes('.')) {
    // Remove existing KB-JWT
    parts.pop();
  }

  // Ensure trailing ~ before KB-JWT
  if (parts[parts.length - 1] !== '') {
    parts.push('');
  }

  parts.push(keyBindingJwt);
  return parts.join('~');
}

/**
 * Get credential type (vct) from SD-JWT
 */
export function getVctFromSDJWT(sdjwt: string): string | undefined {
  const { issuerJwt } = parseSDJWT(sdjwt);
  const payload = decodeJwt(issuerJwt);
  return payload?.vct;
}
