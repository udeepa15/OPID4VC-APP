import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { StoredCredential } from '../types/credential';

interface CredentialCardProps {
  credential: StoredCredential;
  onPress: () => void;
}

export const CredentialCard: React.FC<CredentialCardProps> = ({
  credential,
  onPress,
}) => {
  const isExpired = credential.expiresAt && credential.expiresAt < Date.now();

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View
        style={[
          styles.cardHeader,
          {
            backgroundColor:
              credential.metadata.backgroundColor || '#4A90E2',
          },
        ]}>
        {credential.metadata.logo && (
          <Image
            source={{ uri: credential.metadata.logo }}
            style={styles.logo}
          />
        )}
        <View style={styles.headerText}>
          <Text style={styles.credentialName} numberOfLines={1}>
            {credential.metadata.credentialName || credential.type}
          </Text>
          <Text style={styles.issuerName} numberOfLines={1}>
            {credential.metadata.issuerName || credential.issuer}
          </Text>
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Type:</Text>
          <Text style={styles.value}>{credential.type}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Format:</Text>
          <Text style={styles.value}>{credential.format}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Issued:</Text>
          <Text style={styles.value}>
            {new Date(credential.issuedAt).toLocaleDateString()}
          </Text>
        </View>
        {isExpired && (
          <View style={styles.expiredBanner}>
            <Text style={styles.expiredText}>EXPIRED</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  cardHeader: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  credentialName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  issuerName: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 2,
  },
  cardBody: {
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  expiredBanner: {
    backgroundColor: '#FF6B6B',
    padding: 8,
    marginTop: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  expiredText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
