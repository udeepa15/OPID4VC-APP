import axios from 'axios';
import { Linking } from 'react-native';
import { PresentationSubmission } from '../../types/presentation';

/**
 * Send presentation response in fragment mode
 */
export async function sendFragmentResponse(
  redirectUri: string,
  vpToken: string | string[],
  presentationSubmission: PresentationSubmission,
  state?: string,
): Promise<void> {
  const params = new URLSearchParams({
    vp_token: typeof vpToken === 'string' ? vpToken : JSON.stringify(vpToken),
    presentation_submission: JSON.stringify(presentationSubmission),
  });

  if (state) {
    params.append('state', state);
  }

  const url = `${redirectUri}#${params.toString()}`;

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    throw new Error('Cannot open redirect URI');
  }
}

/**
 * Send presentation response in direct_post mode
 */
export async function sendDirectPostResponse(
  responseUri: string,
  vpToken: string | string[],
  presentationSubmission: PresentationSubmission,
  state?: string,
): Promise<void> {
  try {
    const formData = new URLSearchParams({
      vp_token: typeof vpToken === 'string' ? vpToken : JSON.stringify(vpToken),
      presentation_submission: JSON.stringify(presentationSubmission),
    });

    if (state) {
      formData.append('state', state);
    }

    await axios.post(responseUri, formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  } catch (error) {
    console.error('Error sending direct post response:', error);
    throw new Error('Failed to send presentation');
  }
}

/**
 * Send presentation response in direct_post.jwt mode (encrypted)
 */
export async function sendDirectPostJwtResponse(
  responseUri: string,
  vpToken: string | string[],
  presentationSubmission: PresentationSubmission,
  verifierJwk: JsonWebKey,
  state?: string,
): Promise<void> {
  try {
    // In production, implement JWE encryption here
    // For now, we'll use the same as direct_post
    console.warn('Direct post JWT mode not fully implemented, using direct post');
    await sendDirectPostResponse(responseUri, vpToken, presentationSubmission, state);
  } catch (error) {
    console.error('Error sending direct post JWT response:', error);
    throw new Error('Failed to send encrypted presentation');
  }
}

/**
 * Send error response
 */
export async function sendErrorResponse(
  responseUri: string,
  error: string,
  errorDescription?: string,
  state?: string,
): Promise<void> {
  try {
    const formData = new URLSearchParams({
      error,
    });

    if (errorDescription) {
      formData.append('error_description', errorDescription);
    }

    if (state) {
      formData.append('state', state);
    }

    await axios.post(responseUri, formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  } catch (error) {
    console.error('Error sending error response:', error);
  }
}
