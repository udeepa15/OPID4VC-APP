import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { QRScanner } from '../components/QRScanner';

export const ScanScreen = ({ navigation }: any) => {
  const handleScan = async (data: string) => {
    try {
      // Determine if it's a credential offer or presentation request
      if (
        data.startsWith('openid-credential-offer://') ||
        data.includes('credential_offer')
      ) {
        navigation.replace('IssuanceFlow', { uri: data });
      } else if (
        data.startsWith('openid4vp://') ||
        data.includes('response_type=vp_token')
      ) {
        navigation.replace('PresentationRequest', { uri: data });
      } else {
        Alert.alert('Invalid QR Code', 'The scanned QR code is not recognized');
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to process QR code');
      navigation.goBack();
    }
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <QRScanner onScan={handleScan} onClose={handleClose} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
