import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  ScrollView,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { ConsentDialog } from '../components/ConsentDialog';
import { ClaimsList } from '../components/ClaimsList';
import { parseAuthorizationRequestUri, fetchRequestObject } from '../services/presentation/RequestParser';
import { processDCQLQuery } from '../services/presentation/DCQLProcessor';
import { buildPresentation } from '../services/presentation/PresentationBuilder';
import {
  sendFragmentResponse,
  sendDirectPostResponse,
  sendErrorResponse,
} from '../services/presentation/ResponseService';
import { RootState } from '../store';

export const PresentationRequestScreen = ({ route, navigation }: any) => {
  const { uri } = route.params;
  const credentials = useSelector(
    (state: RootState) => state.credentials.credentials,
  );

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'loading' | 'consent' | 'selection' | 'processing'>('loading');
  const [request, setRequest] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [selectedCredentials, setSelectedCredentials] = useState<string[]>([]);

  useEffect(() => {
    initializePresentation();
  }, []);

  const initializePresentation = async () => {
    try {
      setLoading(true);

      // Parse authorization request
      const parsed = parseAuthorizationRequestUri(uri);
      let requestData = parsed.request;

      // Fetch request if by-reference
      if (parsed.requestUri) {
        requestData = await fetchRequestObject(parsed.requestUri);
      }

      setRequest(requestData);

      // Process DCQL query to find matching credentials
      if (requestData.dcql_query) {
        const matchedCreds = await processDCQLQuery(requestData.dcql_query);
        setMatches(matchedCreds);

        if (matchedCreds.length === 0) {
          Alert.alert(
            'No Matching Credentials',
            'You do not have any credentials that match this request',
            [{ text: 'OK', onPress: () => navigation.goBack() }],
          );
          return;
        }

        // Auto-select if only one match
        if (matchedCreds.length === 1) {
          setSelectedCredentials([matchedCreds[0].credentialId]);
        }
      }

      setLoading(false);
      setStep('consent');
    } catch (error) {
      console.error('Presentation initialization error:', error);
      Alert.alert('Error', 'Failed to process presentation request');
      navigation.goBack();
    }
  };

  const handleAcceptRequest = async () => {
    if (matches.length > 1) {
      setStep('selection');
    } else {
      await processPresentation();
    }
  };

  const handleRejectRequest = async () => {
    // Send error response if possible
    if (request?.response_uri) {
      try {
        await sendErrorResponse(
          request.response_uri,
          'access_denied',
          'User rejected the request',
          request.state,
        );
      } catch (error) {
        console.error('Error sending rejection:', error);
      }
    }
    navigation.goBack();
  };

  const handleToggleCredential = (credentialId: string) => {
    setSelectedCredentials(prev => {
      if (prev.includes(credentialId)) {
        return prev.filter(id => id !== credentialId);
      } else {
        return [...prev, credentialId];
      }
    });
  };

  const handleContinueToPresentation = async () => {
    if (selectedCredentials.length === 0) {
      Alert.alert('Error', 'Please select at least one credential');
      return;
    }
    await processPresentation();
  };

  const processPresentation = async () => {
    try {
      setStep('processing');
      setLoading(true);

      // Filter matches to only selected credentials
      const selectedMatches = matches.filter(m =>
        selectedCredentials.includes(m.credentialId),
      );

      const selectedCreds = credentials.filter(c =>
        selectedCredentials.includes(c.id),
      );

      // Build presentation
      const { vpToken, presentationSubmission } = await buildPresentation(
        selectedMatches,
        selectedCreds,
        request.client_id,
        request.nonce,
      );

      // Send response based on response mode
      const responseMode = request.response_mode || 'fragment';

      if (responseMode === 'direct_post') {
        await sendDirectPostResponse(
          request.response_uri,
          vpToken,
          presentationSubmission,
          request.state,
        );
      } else {
        await sendFragmentResponse(
          request.response_uri || request.client_id,
          vpToken,
          presentationSubmission,
          request.state,
        );
      }

      Alert.alert(
        'Success',
        'Credential presented successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Home'),
          },
        ],
      );
    } catch (error: any) {
      console.error('Presentation processing error:', error);
      Alert.alert('Error', error.message || 'Failed to present credential');
      navigation.goBack();
    }
  };

  if (step === 'loading' || !request) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading request...</Text>
      </View>
    );
  }

  if (step === 'processing') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Presenting credential...</Text>
      </View>
    );
  }

  if (step === 'selection') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Credentials</Text>
          <Text style={styles.subtitle}>
            Choose which credentials to present
          </Text>
        </View>

        <FlatList
          data={matches}
          keyExtractor={item => item.credentialId}
          renderItem={({ item }) => {
            const credential = credentials.find(c => c.id === item.credentialId);
            const isSelected = selectedCredentials.includes(item.credentialId);

            return (
              <TouchableOpacity
                style={[
                  styles.credentialItem,
                  isSelected && styles.selectedCredentialItem,
                ]}
                onPress={() => handleToggleCredential(item.credentialId)}>
                <View style={styles.credentialInfo}>
                  <Text style={styles.credentialType}>
                    {credential?.type || 'Unknown'}
                  </Text>
                  <Text style={styles.requestedClaimsText}>
                    Requested claims: {item.requestedClaims.join(', ')}
                  </Text>
                </View>
                <View
                  style={[
                    styles.checkbox,
                    isSelected && styles.checkboxSelected,
                  ]}>
                  {isSelected && <Text style={styles.checkmark}>✓</Text>}
                </View>
              </TouchableOpacity>
            );
          }}
        />

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinueToPresentation}>
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show consent dialog
  const verifierName = request.client_metadata?.client_name || request.client_id;
  const requestedClaims = matches[0]?.requestedClaims || [];

  return (
    <View style={styles.container}>
      <ConsentDialog
        visible={step === 'consent'}
        title="Presentation Request"
        message={`${verifierName} is requesting the following information:`}
        details={requestedClaims}
        onAccept={handleAcceptRequest}
        onReject={handleRejectRequest}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#4A90E2',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 4,
  },
  credentialItem: {
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCredentialItem: {
    borderColor: '#4A90E2',
  },
  credentialInfo: {
    flex: 1,
  },
  credentialType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  requestedClaimsText: {
    fontSize: 14,
    color: '#666',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#DDD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  checkmark: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  continueButton: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
