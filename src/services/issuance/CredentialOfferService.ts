import { CredentialOffer } from '../../types/issuance';

/**
 * Parse credential offer from URI
 */
export function parseCredentialOfferUri(uri: string): {
  offer?: CredentialOffer;
  offerUri?: string;
} {
  try {
    const url = new URL(uri);
    
    // Handle openid-credential-offer:// scheme
    const searchParams = new URLSearchParams(
      uri.includes('?') ? uri.split('?')[1] : '',
    );

    const offerParam = searchParams.get('credential_offer');
    const offerUriParam = searchParams.get('credential_offer_uri');

    if (offerParam) {
      // By-value offer
      const offer = JSON.parse(decodeURIComponent(offerParam));
      return { offer };
    } else if (offerUriParam) {
      // By-reference offer
      return { offerUri: offerUriParam };
    }

    throw new Error('Invalid credential offer URI');
  } catch (error) {
    console.error('Error parsing credential offer URI:', error);
    throw new Error('Failed to parse credential offer');
  }
}

/**
 * Validate credential offer structure
 */
export function validateCredentialOffer(offer: any): offer is CredentialOffer {
  return (
    offer &&
    typeof offer.credential_issuer === 'string' &&
    Array.isArray(offer.credential_configuration_ids)
  );
}
