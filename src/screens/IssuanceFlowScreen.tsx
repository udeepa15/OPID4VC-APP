import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { ConsentDialog } from '../components/ConsentDialog';
import { parseCredentialOfferUri } from '../services/issuance/CredentialOfferService';
import { fetchCredentialOffer, fetchIssuerMetadata, fetchAuthServerMetadata } from '../api/metadata';
import { exchangePreAuthorizedCode } from '../services/issuance/TokenService';
import { requestCredential } from '../services/issuance/CredentialService';
import { loadCredentials } from '../store/credentialSlice';

export const IssuanceFlowScreen = ({ route, navigation }: any) => {
  const { uri } = route.params;
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'loading' | 'consent' | 'txcode' | 'processing' | 'complete'>('loading');
  const [offer, setOffer] = useState<any>(null);
  const [issuerMetadata, setIssuerMetadata] = useState<any>(null);
  const [txCode, setTxCode] = useState('');
  const [txCodeRequired, setTxCodeRequired] = useState(false);
  const [txCodeMetadata, setTxCodeMetadata] = useState<any>(null);

  useEffect(() => {
    initializeIssuance();
  }, []);

  const initializeIssuance = async () => {
    try {
      setLoading(true);
      
      // Parse credential offer
      const parsed = parseCredentialOfferUri(uri);
      let offerData = parsed.offer;

      // Fetch offer if by-reference
      if (parsed.offerUri) {
        offerData = await fetchCredentialOffer(parsed.offerUri);
      }

      setOffer(offerData);

      // Fetch issuer metadata
      const metadata = await fetchIssuerMetadata(offerData.credential_issuer);
      setIssuerMetadata(metadata);

      // Check if tx_code is required
      const preAuthGrant = offerData.grants?.['urn:ietf:params:oauth:grant-type:pre-authorized_code'];
      if (preAuthGrant?.tx_code) {
        setTxCodeRequired(true);
        setTxCodeMetadata(preAuthGrant.tx_code);
      }

      setLoading(false);
      setStep('consent');
    } catch (error) {
      console.error('Issuance initialization error:', error);
      Alert.alert('Error', 'Failed to process credential offer');
      navigation.goBack();
    }
  };

  const handleAcceptOffer = async () => {
    if (txCodeRequired) {
      setStep('txcode');
    } else {
      await processIssuance();
    }
  };

  const handleRejectOffer = () => {
    navigation.goBack();
  };

  const handleTxCodeSubmit = async () => {
    if (!txCode) {
      Alert.alert('Error', 'Please enter the transaction code');
      return;
    }
    await processIssuance();
  };

  const processIssuance = async () => {
    try {
      setStep('processing');
      setLoading(true);

      // Use pre-authorized code flow
      const preAuthGrant = offer.grants['urn:ietf:params:oauth:grant-type:pre-authorized_code'];
      
      // Get token endpoint from auth server metadata
      const authServerUrl = offer.grants?.authorization_servers?.[0] || offer.credential_issuer;
      const authMetadata = await fetchAuthServerMetadata(authServerUrl);

      // Exchange pre-authorized code for token
      const tokenResponse = await exchangePreAuthorizedCode(
        authMetadata.token_endpoint,
        {
          preAuthorizedCode: preAuthGrant['pre-authorized_code'],
          txCode: txCodeRequired ? txCode : undefined,
        },
      );

      // Request credential
      await requestCredential(
        issuerMetadata.credential_endpoint,
        tokenResponse.access_token,
        {
          credentialConfigurationId: offer.credential_configuration_ids[0],
          issuerUrl: offer.credential_issuer,
          nonce: tokenResponse.c_nonce,
        },
      );

      // Reload credentials
      dispatch(loadCredentials());

      setStep('complete');
      setLoading(false);

      Alert.alert(
        'Success',
        'Credential received successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Home'),
          },
        ],
      );
    } catch (error: any) {
      console.error('Issuance processing error:', error);
      Alert.alert('Error', error.message || 'Failed to receive credential');
      navigation.goBack();
    }
  };

  if (step === 'loading' || !offer || !issuerMetadata) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading offer...</Text>
      </View>
    );
  }

  if (step === 'txcode') {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Transaction Code Required</Text>
          <Text style={styles.description}>
            {txCodeMetadata?.description || 'Please enter the transaction code'}
          </Text>
          
          <TextInput
            style={styles.input}
            placeholder={txCodeMetadata?.input_mode === 'numeric' ? 'Enter code (numeric)' : 'Enter code'}
            keyboardType={txCodeMetadata?.input_mode === 'numeric' ? 'numeric' : 'default'}
            maxLength={txCodeMetadata?.length}
            value={txCode}
            onChangeText={setTxCode}
          />

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleTxCodeSubmit}>
            <Text style={styles.submitButtonText}>Submit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (step === 'processing') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Receiving credential...</Text>
      </View>
    );
  }

  // Show consent dialog
  const credentialNames = offer.credential_configuration_ids
    .map((id: string) => {
      const config = issuerMetadata.credential_configurations_supported?.[id];
      return config?.display?.[0]?.name || id;
    });

  return (
    <View style={styles.container}>
      <ConsentDialog
        visible={step === 'consent'}
        title="Credential Offer"
        message={`${issuerMetadata.display?.[0]?.name || offer.credential_issuer} wants to issue the following credentials:`}
        details={credentialNames}
        onAccept={handleAcceptOffer}
        onReject={handleRejectOffer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#FFF',
    marginBottom: 20,
  },
  submitButton: {
    width: '100%',
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    width: '100%',
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
});
