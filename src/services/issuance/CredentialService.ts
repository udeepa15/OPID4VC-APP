import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { CredentialRequest, CredentialResponse } from '../../types/issuance';
import { StoredCredential } from '../../types/credential';
import { generateKey } from '../../crypto/keys';
import { generateProof } from '../../crypto/proof';
import { getDisclosedClaims, getVctFromSDJWT } from '../../crypto/sdjwt';
import { decodeJwt } from '../../crypto/jwt';
import { storeCredential } from '../storage/CredentialStore';
import { storeKeyPair, updateKeyPairCredentialAssociation } from '../storage/KeyStore';

/**
 * Request a credential from the issuer
 */
export async function requestCredential(
  credentialEndpoint: string,
  accessToken: string,
  params: {
    format?: string;
    credentialConfigurationId?: string;
    credentialIdentifier?: string;
    issuerUrl: string;
    nonce?: string;
  },
): Promise<CredentialResponse> {
  try {
    // Generate key for credential binding
    const keyPair = await generateKey('ES256');
    await storeKeyPair(keyPair);

    // Generate proof
    const proof = await generateProof(
      keyPair.id,
      keyPair.privateKeyRef,
      keyPair.publicKey,
      keyPair.algorithm,
      params.issuerUrl,
      params.nonce,
    );

    const request: CredentialRequest = {
      proofs: {
        jwt: [proof],
      },
    };

    if (params.credentialConfigurationId) {
      request.credential_configuration_id = params.credentialConfigurationId;
    } else if (params.credentialIdentifier) {
      request.credential_identifier = params.credentialIdentifier;
    }

    if (params.format) {
      request.format = params.format;
    }

    const response = await axios.post(credentialEndpoint, request, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    // Store the credential
    if (response.data.credential) {
      const credential = await processAndStoreCredential(
        response.data.credential,
        params.format || 'vc+sd-jwt',
        params.issuerUrl,
        keyPair.id,
      );

      // Update key pair association
      await updateKeyPairCredentialAssociation(keyPair.id, credential.id);
    }

    return response.data;
  } catch (error: any) {
    console.error('Error requesting credential:', error);
    throw new Error(
      error.response?.data?.error || 'Failed to request credential',
    );
  }
}

/**
 * Process and store received credential
 */
async function processAndStoreCredential(
  credentialData: string,
  format: string,
  issuer: string,
  keyId: string,
): Promise<StoredCredential> {
  let claims: Record<string, any> = {};
  let type = 'VerifiableCredential';
  let expiresAt: number | undefined;

  if (format === 'vc+sd-jwt') {
    // Process SD-JWT VC
    claims = getDisclosedClaims(credentialData);
    type = getVctFromSDJWT(credentialData) || type;
    
    const payload = decodeJwt(credentialData.split('~')[0]);
    expiresAt = payload?.exp ? payload.exp * 1000 : undefined;
  } else if (format === 'jwt_vc_json') {
    // Process JWT VC
    const payload = decodeJwt(credentialData);
    claims = payload?.vc?.credentialSubject || {};
    type = payload?.vc?.type?.[1] || type;
    expiresAt = payload?.exp ? payload.exp * 1000 : undefined;
  }

  const credential: StoredCredential = {
    id: uuidv4(),
    format: format as any,
    credential: credentialData,
    type,
    issuer,
    issuedAt: Date.now(),
    expiresAt,
    claims,
    keyId,
    metadata: {
      issuerName: issuer,
      credentialName: type,
    },
  };

  await storeCredential(credential);
  return credential;
}

/**
 * Request multiple credentials (batch)
 */
export async function requestMultipleCredentials(
  credentialEndpoint: string,
  accessToken: string,
  credentialIdentifiers: string[],
  params: {
    issuerUrl: string;
    nonce?: string;
  },
): Promise<CredentialResponse[]> {
  const results: CredentialResponse[] = [];

  for (const identifier of credentialIdentifiers) {
    try {
      const result = await requestCredential(
        credentialEndpoint,
        accessToken,
        {
          credentialIdentifier: identifier,
          issuerUrl: params.issuerUrl,
          nonce: params.nonce,
        },
      );
      results.push(result);
    } catch (error) {
      console.error(`Error requesting credential ${identifier}:`, error);
    }
  }

  return results;
}
