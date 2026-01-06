import AsyncStorage from '@react-native-async-storage/async-storage';
import { StoredCredential } from '../types/credential';

const CREDENTIALS_KEY = 'credentials';

/**
 * Store a credential
 */
export async function storeCredential(credential: StoredCredential): Promise<void> {
  try {
    const credentials = await getAllCredentials();
    credentials.push(credential);
    await AsyncStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials));
  } catch (error) {
    console.error('Error storing credential:', error);
    throw new Error('Failed to store credential');
  }
}

/**
 * Get all stored credentials
 */
export async function getAllCredentials(): Promise<StoredCredential[]> {
  try {
    const data = await AsyncStorage.getItem(CREDENTIALS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error retrieving credentials:', error);
    return [];
  }
}

/**
 * Get a credential by ID
 */
export async function getCredential(id: string): Promise<StoredCredential | null> {
  try {
    const credentials = await getAllCredentials();
    return credentials.find(c => c.id === id) || null;
  } catch (error) {
    console.error('Error retrieving credential:', error);
    return null;
  }
}

/**
 * Delete a credential
 */
export async function deleteCredential(id: string): Promise<void> {
  try {
    const credentials = await getAllCredentials();
    const filtered = credentials.filter(c => c.id !== id);
    await AsyncStorage.setItem(CREDENTIALS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting credential:', error);
    throw new Error('Failed to delete credential');
  }
}

/**
 * Clear all credentials
 */
export async function clearAllCredentials(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CREDENTIALS_KEY);
  } catch (error) {
    console.error('Error clearing credentials:', error);
    throw new Error('Failed to clear credentials');
  }
}

/**
 * Find credentials by format
 */
export async function findCredentialsByFormat(
  format: string,
): Promise<StoredCredential[]> {
  try {
    const credentials = await getAllCredentials();
    return credentials.filter(c => c.format === format);
  } catch (error) {
    console.error('Error finding credentials by format:', error);
    return [];
  }
}

/**
 * Find credentials by type
 */
export async function findCredentialsByType(
  type: string,
): Promise<StoredCredential[]> {
  try {
    const credentials = await getAllCredentials();
    return credentials.filter(c => c.type === type);
  } catch (error) {
    console.error('Error finding credentials by type:', error);
    return [];
  }
}
