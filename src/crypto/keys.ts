import * as Keychain from 'react-native-keychain';
import { v4 as uuidv4 } from 'uuid';
import { generateKeyPair, exportJWK } from './jwt';

export type KeyAlgorithm = 'ES256' | 'EdDSA';

export interface KeyPair {
  id: string;
  algorithm: KeyAlgorithm;
  publicKey: JsonWebKey;
  privateKeyRef: string;
  createdAt: number;
  associatedCredentialId?: string;
}

/**
 * Generate a new key pair for credential binding
 */
export async function generateKey(
  algorithm: KeyAlgorithm = 'ES256',
): Promise<KeyPair> {
  const keyId = uuidv4();
  const { publicKey, privateKey } = await generateKeyPair(algorithm);

  // Store private key securely
  const privateKeyRef = `key_${keyId}`;
  await Keychain.setGenericPassword(
    privateKeyRef,
    JSON.stringify(privateKey),
    {
      service: privateKeyRef,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED,
    },
  );

  const publicJWK = await exportJWK(publicKey);

  const keyPair: KeyPair = {
    id: keyId,
    algorithm,
    publicKey: publicJWK,
    privateKeyRef,
    createdAt: Date.now(),
  };

  return keyPair;
}

/**
 * Retrieve private key from secure storage
 */
export async function getPrivateKey(keyRef: string): Promise<CryptoKey | null> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: keyRef,
    });

    if (credentials && credentials.password) {
      const privateKeyJWK = JSON.parse(credentials.password);
      // Import the key back to CryptoKey
      return await crypto.subtle.importKey(
        'jwk',
        privateKeyJWK,
        privateKeyJWK.alg === 'ES256'
          ? { name: 'ECDSA', namedCurve: 'P-256' }
          : { name: 'Ed25519' },
        true,
        ['sign'],
      );
    }
    return null;
  } catch (error) {
    console.error('Error retrieving private key:', error);
    return null;
  }
}

/**
 * Delete a key from secure storage
 */
export async function deleteKey(keyRef: string): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: keyRef });
  } catch (error) {
    console.error('Error deleting key:', error);
  }
}

/**
 * Generate a DID:KEY identifier from a public key
 */
export function generateDidKey(publicKey: JsonWebKey): string {
  // Simplified DID:KEY generation
  // In production, use proper multicodec encoding
  const jwkString = JSON.stringify(publicKey);
  const encoded = Buffer.from(jwkString).toString('base64url');
  return `did:key:${encoded}`;
}

/**
 * Generate a DID:JWK identifier from a public key
 */
export function generateDidJwk(publicKey: JsonWebKey): string {
  const jwkString = JSON.stringify(publicKey);
  const encoded = Buffer.from(jwkString).toString('base64url');
  return `did:jwk:${encoded}`;
}
