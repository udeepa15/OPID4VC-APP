import {
  DCQLQuery,
  CredentialQuery,
  MatchedCredential,
} from '../../types/presentation';
import { StoredCredential } from '../../types/credential';
import { getAllCredentials } from '../storage/CredentialStore';
import { getDisclosedClaims, getVctFromSDJWT } from '../../crypto/sdjwt';
import { decodeJwt } from '../../crypto/jwt';

/**
 * Process DCQL query and find matching credentials
 */
export async function processDCQLQuery(
  query: DCQLQuery,
): Promise<MatchedCredential[]> {
  const allCredentials = await getAllCredentials();
  const matches: MatchedCredential[] = [];

  for (const credQuery of query.credentials) {
    const matchingCreds = await findMatchingCredentials(
      credQuery,
      allCredentials,
    );
    matches.push(...matchingCreds);
  }

  return matches;
}

/**
 * Find credentials matching a specific query
 */
async function findMatchingCredentials(
  query: CredentialQuery,
  credentials: StoredCredential[],
): Promise<MatchedCredential[]> {
  const matches: MatchedCredential[] = [];

  for (const credential of credentials) {
    // Check format match
    if (credential.format !== query.format) {
      continue;
    }

    // Check meta requirements
    if (query.meta) {
      if (!matchesMeta(credential, query.meta, query.format)) {
        continue;
      }
    }

    // Get available claims
    const availableClaims = credential.claims;

    // Extract requested claim names
    const requestedClaims = query.claims?.map(c => c.path[c.path.length - 1]) || [];

    // Check if credential has all requested claims
    const hasAllClaims = requestedClaims.every(
      claimName => claimName in availableClaims,
    );

    if (hasAllClaims || requestedClaims.length === 0) {
      matches.push({
        credentialId: credential.id,
        queryId: query.id,
        format: credential.format,
        requestedClaims,
        availableClaims,
      });
    }
  }

  return matches;
}

/**
 * Check if credential matches meta requirements
 */
function matchesMeta(
  credential: StoredCredential,
  meta: any,
  format: string,
): boolean {
  if (format === 'vc+sd-jwt') {
    // Check vct_values
    if (meta.vct_values) {
      const vct = getVctFromSDJWT(credential.credential);
      return meta.vct_values.includes(vct);
    }
  } else if (format === 'mso_mdoc') {
    // Check doctype_value
    if (meta.doctype_value) {
      // Extract doctype from mdoc (simplified)
      return credential.type === meta.doctype_value;
    }
  } else if (format === 'jwt_vc_json') {
    // Check type values
    if (meta.type_values) {
      return meta.type_values.includes(credential.type);
    }
  }

  return true;
}

/**
 * Get claim value from credential
 */
export function getClaimValue(
  credential: StoredCredential,
  claimPath: string[],
): any {
  let value = credential.claims;

  for (const segment of claimPath) {
    if (value && typeof value === 'object' && segment in value) {
      value = value[segment];
    } else {
      return undefined;
    }
  }

  return value;
}
