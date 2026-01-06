import { Linking } from 'react-native';

/**
 * Parse deep link URL
 */
export function parseDeepLink(url: string): {
  scheme: string;
  params: Record<string, string>;
} {
  try {
    const urlObj = new URL(url);
    const scheme = urlObj.protocol.replace(':', '');
    const params: Record<string, string> = {};

    urlObj.searchParams.forEach((value, key) => {
      params[key] = value;
    });

    return { scheme, params };
  } catch (error) {
    console.error('Error parsing deep link:', error);
    return { scheme: '', params: {} };
  }
}

/**
 * Handle credential offer deep link
 */
export function handleCredentialOfferLink(
  url: string,
  navigation: any,
): void {
  navigation.navigate('IssuanceFlow', { uri: url });
}

/**
 * Handle presentation request deep link
 */
export function handlePresentationRequestLink(
  url: string,
  navigation: any,
): void {
  navigation.navigate('PresentationRequest', { uri: url });
}

/**
 * Get initial deep link URL
 */
export async function getInitialDeepLink(): Promise<string | null> {
  try {
    const url = await Linking.getInitialURL();
    return url;
  } catch (error) {
    console.error('Error getting initial deep link:', error);
    return null;
  }
}
