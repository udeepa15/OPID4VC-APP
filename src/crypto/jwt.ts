import { SignJWT, importJWK, exportJWK as joseExportJWK } from 'jose';
import { getRandomValues } from 'react-native-quick-crypto';

export type KeyAlgorithm = 'ES256' | 'EdDSA';

/**
 * Generate a key pair
 */
export async function generateKeyPair(algorithm: KeyAlgorithm): Promise<CryptoKeyPair> {
  const alg = algorithm === 'ES256' 
    ? { name: 'ECDSA', namedCurve: 'P-256' }
    : { name: 'Ed25519' };

  return await crypto.subtle.generateKey(
    alg,
    true,
    ['sign', 'verify'],
  );
}

/**
 * Export public key as JWK
 */
export async function exportJWK(key: CryptoKey): Promise<JsonWebKey> {
  return await crypto.subtle.exportKey('jwk', key);
}

/**
 * Create a JWT proof for credential request
 */
export async function createProofJwt(
  privateKey: CryptoKey,
  publicKey: JsonWebKey,
  payload: {
    aud: string;
    iat: number;
    nonce?: string;
  },
  algorithm: KeyAlgorithm,
): Promise<string> {
  const jwk = await joseExportJWK(privateKey);
  const key = await importJWK(jwk, algorithm);

  const jwt = await new SignJWT(payload)
    .setProtectedHeader({
      alg: algorithm,
      typ: 'openid4vci-proof+jwt',
      jwk: publicKey,
    })
    .sign(key);

  return jwt;
}

/**
 * Create a key binding JWT for SD-JWT presentations
 */
export async function createKeyBindingJwt(
  privateKey: CryptoKey,
  payload: {
    aud: string;
    nonce: string;
    iat: number;
  },
  algorithm: KeyAlgorithm,
): Promise<string> {
  const jwk = await joseExportJWK(privateKey);
  const key = await importJWK(jwk, algorithm);

  const jwt = await new SignJWT(payload)
    .setProtectedHeader({
      alg: algorithm,
      typ: 'kb+jwt',
    })
    .sign(key);

  return jwt;
}

/**
 * Verify a JWT signature
 */
export async function verifyJwt(
  jwt: string,
  publicKey: JsonWebKey,
): Promise<boolean> {
  try {
    const { jwtVerify } = await import('jose');
    const key = await importJWK(publicKey);
    await jwtVerify(jwt, key);
    return true;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return false;
  }
}

/**
 * Decode JWT without verification
 */
export function decodeJwt(jwt: string): any {
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }
    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64url').toString('utf-8'),
    );
    return payload;
  } catch (error) {
    console.error('JWT decode failed:', error);
    return null;
  }
}

/**
 * Generate random bytes for PKCE and nonces
 */
export function generateRandomBytes(length: number): Uint8Array {
  const array = new Uint8Array(length);
  getRandomValues(array);
  return array;
}

/**
 * Generate code verifier for PKCE
 */
export function generateCodeVerifier(): string {
  const randomBytes = generateRandomBytes(32);
  return Buffer.from(randomBytes).toString('base64url');
}

/**
 * Generate code challenge from verifier
 */
export async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Buffer.from(hashBuffer).toString('base64url');
}

/**
 * Generate a random state parameter
 */
export function generateState(): string {
  const randomBytes = generateRandomBytes(16);
  return Buffer.from(randomBytes).toString('base64url');
}

/**
 * Generate a random nonce
 */
export function generateNonce(): string {
  const randomBytes = generateRandomBytes(16);
  return Buffer.from(randomBytes).toString('base64url');
}
