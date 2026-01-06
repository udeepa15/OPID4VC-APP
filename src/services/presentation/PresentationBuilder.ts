import { StoredCredential } from '../../types/credential';
import { MatchedCredential, PresentationSubmission } from '../../types/presentation';
import { createSelectiveDisclosure, addKeyBindingJwt } from '../../crypto/sdjwt';
import { createKeyBindingJwt } from '../../crypto/jwt';
import { getPrivateKey } from '../../crypto/keys';
import { getKeyPair } from '../storage/KeyStore';

/**
 * Build verifiable presentation for matched credentials
 */
export async function buildPresentation(
  matches: MatchedCredential[],
  credentials: StoredCredential[],
  verifierId: string,
  nonce: string,
): Promise<{ vpToken: string | string[]; presentationSubmission: PresentationSubmission }> {
  const presentations: string[] = [];
  const descriptorMap: any[] = [];

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const credential = credentials.find(c => c.id === match.credentialId);

    if (!credential) {
      continue;
    }

    let presentation = credential.credential;

    // Handle SD-JWT selective disclosure
    if (credential.format === 'vc+sd-jwt') {
      // Create selective disclosure
      presentation = createSelectiveDisclosure(
        credential.credential,
        match.requestedClaims,
      );

      // Add key binding JWT
      const keyPair = await getKeyPair(credential.keyId);
      if (keyPair) {
        const privateKey = await getPrivateKey(keyPair.privateKeyRef);
        if (privateKey) {
          const kbJwt = await createKeyBindingJwt(
            privateKey,
            {
              aud: verifierId,
              nonce,
              iat: Math.floor(Date.now() / 1000),
            },
            keyPair.algorithm,
          );

          presentation = addKeyBindingJwt(presentation, kbJwt);
        }
      }
    }

    presentations.push(presentation);

    descriptorMap.push({
      id: match.queryId,
      format: match.format,
      path: presentations.length === 1 ? '$' : `$[${i}]`,
    });
  }

  const presentationSubmission: PresentationSubmission = {
    id: generateSubmissionId(),
    definition_id: 'dcql_request',
    descriptor_map: descriptorMap,
  };

  const vpToken = presentations.length === 1 ? presentations[0] : presentations;

  return { vpToken, presentationSubmission };
}

/**
 * Generate a submission ID
 */
function generateSubmissionId(): string {
  return `submission_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}
