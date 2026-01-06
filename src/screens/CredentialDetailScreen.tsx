import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { ClaimsList } from '../components/ClaimsList';
import { deleteCredential } from '../services/storage/CredentialStore';
import { RootState } from '../store';

export const CredentialDetailScreen = ({ route, navigation }: any) => {
  const { credentialId } = route.params;
  const [credential, setCredential] = useState<any>(null);
  const credentials = useSelector(
    (state: RootState) => state.credentials.credentials,
  );

  useEffect(() => {
    const cred = credentials.find(c => c.id === credentialId);
    setCredential(cred);
  }, [credentialId, credentials]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Credential',
      'Are you sure you want to delete this credential?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCredential(credentialId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete credential');
            }
          },
        },
      ],
    );
  };

  if (!credential) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Credential not found</Text>
      </View>
    );
  }

  const isExpired =
    credential.expiresAt && credential.expiresAt < Date.now();

  return (
    <View style={styles.container}>
      <ScrollView>
        <View
          style={[
            styles.header,
            {
              backgroundColor:
                credential.metadata.backgroundColor || '#4A90E2',
            },
          ]}>
          <Text style={styles.credentialName}>
            {credential.metadata.credentialName || credential.type}
          </Text>
          <Text style={styles.issuerName}>
            Issued by: {credential.metadata.issuerName || credential.issuer}
          </Text>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Type:</Text>
            <Text style={styles.infoValue}>{credential.type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Format:</Text>
            <Text style={styles.infoValue}>{credential.format}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Issued:</Text>
            <Text style={styles.infoValue}>
              {new Date(credential.issuedAt).toLocaleString()}
            </Text>
          </View>
          {credential.expiresAt && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Expires:</Text>
              <Text
                style={[
                  styles.infoValue,
                  isExpired && styles.expiredText,
                ]}>
                {new Date(credential.expiresAt).toLocaleString()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.claimsSection}>
          <Text style={styles.sectionTitle}>Claims</Text>
          <ClaimsList claims={credential.claims} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete Credential</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 24,
  },
  credentialName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  issuerName: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  infoSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginTop: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  expiredText: {
    color: '#FF6B6B',
  },
  claimsSection: {
    marginTop: 16,
    backgroundColor: '#FFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 100,
  },
});
