import AsyncStorage from '@react-native-async-storage/async-storage';
import { KeyPair } from '../../crypto/keys';

const KEYS_KEY = 'keys';

/**
 * Store a key pair metadata
 */
export async function storeKeyPair(keyPair: KeyPair): Promise<void> {
  try {
    const keys = await getAllKeyPairs();
    keys.push(keyPair);
    await AsyncStorage.setItem(KEYS_KEY, JSON.stringify(keys));
  } catch (error) {
    console.error('Error storing key pair:', error);
    throw new Error('Failed to store key pair');
  }
}

/**
 * Get all stored key pairs
 */
export async function getAllKeyPairs(): Promise<KeyPair[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error retrieving key pairs:', error);
    return [];
  }
}

/**
 * Get a key pair by ID
 */
export async function getKeyPair(id: string): Promise<KeyPair | null> {
  try {
    const keys = await getAllKeyPairs();
    return keys.find(k => k.id === id) || null;
  } catch (error) {
    console.error('Error retrieving key pair:', error);
    return null;
  }
}

/**
 * Delete a key pair
 */
export async function deleteKeyPair(id: string): Promise<void> {
  try {
    const keys = await getAllKeyPairs();
    const filtered = keys.filter(k => k.id !== id);
    await AsyncStorage.setItem(KEYS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting key pair:', error);
    throw new Error('Failed to delete key pair');
  }
}

/**
 * Update key pair with credential association
 */
export async function updateKeyPairCredentialAssociation(
  keyId: string,
  credentialId: string,
): Promise<void> {
  try {
    const keys = await getAllKeyPairs();
    const key = keys.find(k => k.id === keyId);
    
    if (key) {
      key.associatedCredentialId = credentialId;
      await AsyncStorage.setItem(KEYS_KEY, JSON.stringify(keys));
    }
  } catch (error) {
    console.error('Error updating key pair association:', error);
    throw new Error('Failed to update key pair association');
  }
}

/**
 * Clear all key pairs
 */
export async function clearAllKeyPairs(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS_KEY);
  } catch (error) {
    console.error('Error clearing key pairs:', error);
    throw new Error('Failed to clear key pairs');
  }
}
