import React, { useEffect } from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Linking } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { ScanScreen } from '../screens/ScanScreen';
import { CredentialDetailScreen } from '../screens/CredentialDetailScreen';
import { IssuanceFlowScreen } from '../screens/IssuanceFlowScreen';
import { PresentationRequestScreen } from '../screens/PresentationRequestScreen';

const Stack = createNativeStackNavigator();

const linking: LinkingOptions<any> = {
  prefixes: [
    'openid-credential-offer://',
    'openid4vp://',
    'wallet-callback://',
  ],
  config: {
    screens: {
      Home: '',
      Scan: 'scan',
      CredentialDetail: 'credential/:credentialId',
      IssuanceFlow: {
        path: 'issue',
        parse: {
          uri: (uri: string) => decodeURIComponent(uri),
        },
      },
      PresentationRequest: {
        path: 'present',
        parse: {
          uri: (uri: string) => decodeURIComponent(uri),
        },
      },
    },
  },
};

export const AppNavigator = () => {
  useEffect(() => {
    // Handle deep linking when app is already open
    const subscription = Linking.addEventListener('url', ({ url }) => {
      console.log('Deep link received:', url);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#4A90E2',
          },
          headerTintColor: '#FFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Scan"
          component={ScanScreen}
          options={{
            title: 'Scan QR Code',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="CredentialDetail"
          component={CredentialDetailScreen}
          options={{ title: 'Credential Details' }}
        />
        <Stack.Screen
          name="IssuanceFlow"
          component={IssuanceFlowScreen}
          options={{ title: 'Receive Credential' }}
        />
        <Stack.Screen
          name="PresentationRequest"
          component={PresentationRequestScreen}
          options={{ title: 'Present Credential' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
