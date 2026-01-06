/**
 * Format date to readable string
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format datetime to readable string
 */
export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) {
    return str;
  }
  return str.substring(0, maxLength - 3) + '...';
}

/**
 * Format credential type to readable name
 */
export function formatCredentialType(type: string): string {
  // Remove common prefixes/suffixes
  let formatted = type
    .replace(/Credential$/, '')
    .replace(/VerifiableCredential/, '');

  // Convert camelCase to Title Case
  formatted = formatted.replace(/([A-Z])/g, ' $1').trim();

  // Capitalize first letter
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
