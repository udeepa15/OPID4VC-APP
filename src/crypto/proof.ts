import { createProofJwt } from './jwt';
import { getPrivateKey } from './keys';

/**
 * Generate a proof for credential request
 */
export async function generateProof(
  keyId: string,
  keyRef: string,
  publicKey: JsonWebKey,
  algorithm: 'ES256' | 'EdDSA',
  issuerUrl: string,
  nonce?: string,
): Promise<string> {
  const privateKey = await getPrivateKey(keyRef);
  
  if (!privateKey) {
    throw new Error('Private key not found');
  }

  const payload = {
    aud: issuerUrl,
    iat: Math.floor(Date.now() / 1000),
    ...(nonce && { nonce }),
  };

  return await createProofJwt(privateKey, publicKey, payload, algorithm);
}
