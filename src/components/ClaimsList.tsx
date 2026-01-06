import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

interface ClaimsListProps {
  claims: Record<string, any>;
  requestedClaims?: string[];
}

export const ClaimsList: React.FC<ClaimsListProps> = ({
  claims,
  requestedClaims,
}) => {
  const renderClaimValue = (value: any): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  return (
    <ScrollView style={styles.container}>
      {Object.entries(claims).map(([key, value]) => {
        const isRequested = requestedClaims?.includes(key);
        
        return (
          <View
            key={key}
            style={[
              styles.claimRow,
              isRequested && styles.requestedClaimRow,
            ]}>
            <Text style={styles.claimLabel}>{key}</Text>
            <Text style={styles.claimValue}>{renderClaimValue(value)}</Text>
            {isRequested && (
              <View style={styles.requestedBadge}>
                <Text style={styles.requestedBadgeText}>Requested</Text>
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  claimRow: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFF',
  },
  requestedClaimRow: {
    backgroundColor: '#F0F8FF',
  },
  claimLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  claimValue: {
    fontSize: 16,
    color: '#333',
  },
  requestedBadge: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  requestedBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
