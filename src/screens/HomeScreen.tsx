import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { CredentialCard } from '../components/CredentialCard';
import { loadCredentials } from '../store/credentialSlice';
import { RootState, AppDispatch } from '../store';

export const HomeScreen = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { credentials, loading } = useSelector(
    (state: RootState) => state.credentials,
  );

  useEffect(() => {
    dispatch(loadCredentials());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(loadCredentials());
  };

  const handleCredentialPress = (credentialId: string) => {
    navigation.navigate('CredentialDetail', { credentialId });
  };

  const handleScanPress = () => {
    navigation.navigate('Scan');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Credentials</Text>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={handleScanPress}>
          <Text style={styles.scanButtonText}>Scan QR</Text>
        </TouchableOpacity>
      </View>

      {credentials.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>No Credentials Yet</Text>
          <Text style={styles.emptyStateText}>
            Scan a QR code to receive your first credential
          </Text>
          <TouchableOpacity
            style={styles.emptyStateButton}
            onPress={handleScanPress}>
            <Text style={styles.emptyStateButtonText}>Scan QR Code</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={credentials}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <CredentialCard
              credential={item}
              onPress={() => handleCredentialPress(item.id)}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#4A90E2',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  scanButton: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  scanButtonText: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyStateButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
