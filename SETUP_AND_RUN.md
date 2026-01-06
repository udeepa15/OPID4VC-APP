# OpenID4VC Wallet - Setup and Run Guide

## Overview

This is a React Native mobile wallet application that implements the OpenID for Verifiable Credentials (OpenID4VC) specifications, supporting both credential issuance (OpenID4VCI) and credential presentation (OpenID4VP).

## Prerequisites

Before running the application, ensure you have the following installed:

### Required Software

1. **Node.js** (v18 or later)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm or Yarn**
   - Comes with Node.js
   - Verify installation: `npm --version`

3. **React Native CLI**
   ```bash
   npm install -g react-native-cli
   ```

### For iOS Development

1. **macOS** (Required for iOS development)

2. **Xcode** (version 14 or later)
   - Install from Mac App Store
   - Install Xcode Command Line Tools:
     ```bash
     xcode-select --install
     ```

3. **CocoaPods**
   ```bash
   sudo gem install cocoapods
   ```

4. **iOS Simulator** (comes with Xcode)

### For Android Development

1. **Android Studio**
   - Download from: https://developer.android.com/studio
   - Install Android SDK (API Level 33 or later)

2. **Java Development Kit (JDK)** (version 11 or later)
   - Download from: https://adoptium.net/

3. **Android Environment Variables**
   
   Add to your `~/.bashrc`, `~/.zshrc`, or `~/.bash_profile`:
   
   ```bash
   export ANDROID_HOME=$HOME/Android/Sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```

4. **Android Emulator** or physical device with USB debugging enabled

## Installation Steps

### 1. Install Dependencies

Navigate to the project directory and install npm packages:

```bash
cd /home/udeepa/VC/OPID4VC-APP
npm install
```

This will install all dependencies listed in `package.json`.

### 2. iOS Setup (macOS only)

Install iOS dependencies using CocoaPods:

```bash
cd ios
pod install
cd ..
```

**Note**: If you encounter issues with pod installation, try:
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### 3. Android Setup

No additional setup required. Gradle will download dependencies automatically on first build.

However, ensure your `android/local.properties` file exists with the correct SDK path:

```properties
sdk.dir=/Users/YOUR_USERNAME/Library/Android/sdk  # macOS
# OR
sdk.dir=/home/YOUR_USERNAME/Android/Sdk  # Linux
# OR
sdk.dir=C:\\Users\\YOUR_USERNAME\\AppData\\Local\\Android\\Sdk  # Windows
```

## Running the Application

### Start Metro Bundler

First, start the Metro JavaScript bundler:

```bash
npm start
```

Keep this terminal window open.

### Run on iOS

In a new terminal window:

```bash
npm run ios
```

**Alternative**: Run specific iOS simulator:
```bash
npm run ios -- --simulator="iPhone 14 Pro"
```

**Using Xcode**:
1. Open `ios/openid4vc-wallet.xcworkspace` in Xcode (NOT .xcodeproj)
2. Select target device/simulator
3. Click the Run button (▶️)

### Run on Android

In a new terminal window:

```bash
npm run android
```

**Using Android Studio**:
1. Open the `android` folder in Android Studio
2. Wait for Gradle sync to complete
3. Select target device/emulator
4. Click the Run button (▶️)

## Development Commands

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

### Running Tests

```bash
npm test
```

### Clean Build

If you encounter build issues, try cleaning:

**iOS**:
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
```

**Android**:
```bash
cd android
./gradlew clean
cd ..
```

**Metro Cache**:
```bash
npm start -- --reset-cache
```

## Application Features

### 1. Credential Issuance (OpenID4VCI)

The wallet supports receiving credentials from issuers via:

- **QR Code Scanning**: Scan credential offer QR codes
- **Deep Links**: Handle `openid-credential-offer://` URIs
- **Authorization Code Flow**: Full OAuth 2.0 authorization with PKCE
- **Pre-Authorized Code Flow**: Direct issuance with optional transaction codes

**Supported Credential Formats**:
- SD-JWT VC (Selective Disclosure JWT Verifiable Credentials)
- JWT VC (W3C Verifiable Credentials in JWT format)

### 2. Credential Presentation (OpenID4VP)

The wallet supports presenting credentials to verifiers via:

- **QR Code Scanning**: Scan presentation request QR codes
- **Deep Links**: Handle `openid4vp://` URIs
- **DCQL Query Processing**: Digital Credentials Query Language
- **Selective Disclosure**: Choose which claims to share
- **Multiple Response Modes**: Fragment, Direct Post, Direct Post JWT

### 3. Credential Management

- View all stored credentials
- View credential details and claims
- Delete credentials
- Automatic expiry detection

## Testing the Wallet

### Testing Credential Issuance

1. **With a Test Issuer**:
   - Set up a test credential issuer (or use a public test server)
   - Generate a credential offer QR code or deep link
   - Scan the QR code or open the deep link in the wallet
   - Follow the issuance flow

2. **Example Credential Offer URI**:
   ```
   openid-credential-offer://?credential_offer=%7B%22credential_issuer%22%3A%22https%3A%2F%2Fissuer.example.com%22%2C%22credential_configuration_ids%22%3A%5B%22UniversityDegree%22%5D%2C%22grants%22%3A%7B%22urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Apre-authorized_code%22%3A%7B%22pre-authorized_code%22%3A%22test-code-123%22%7D%7D%7D
   ```

### Testing Credential Presentation

1. **With a Test Verifier**:
   - Set up a test verifier (or use a public test server)
   - Generate a presentation request QR code or deep link
   - Scan the QR code or open the deep link in the wallet
   - Select credentials and approve presentation

2. **Example Presentation Request URI**:
   ```
   openid4vp://?client_id=verifier.example.com&response_type=vp_token&response_mode=direct_post&response_uri=https://verifier.example.com/response&nonce=n-0S6_WzA2Mj
   ```

## Deep Linking

The wallet supports the following URL schemes:

- `openid-credential-offer://` - For credential offers
- `openid4vp://` - For presentation requests
- `wallet-callback://` - For OAuth callbacks

### Testing Deep Links

**iOS Simulator**:
```bash
xcrun simctl openurl booted "openid-credential-offer://..."
```

**Android Emulator**:
```bash
adb shell am start -a android.intent.action.VIEW -d "openid-credential-offer://..."
```

## Troubleshooting

### Common Issues

1. **Metro bundler connection issues**
   - Ensure Metro is running (`npm start`)
   - Reset cache: `npm start -- --reset-cache`

2. **iOS build fails**
   - Clean build folder in Xcode (Product → Clean Build Folder)
   - Delete derived data
   - Reinstall pods: `cd ios && pod install && cd ..`

3. **Android build fails**
   - Clean Gradle: `cd android && ./gradlew clean && cd ..`
   - Check ANDROID_HOME environment variable
   - Ensure JDK is properly installed

4. **Camera not working**
   - Grant camera permissions when prompted
   - On iOS: Check Settings → Privacy → Camera
   - On Android: Check Settings → Apps → Permissions

5. **Deep links not working**
   - Verify AndroidManifest.xml has correct intent filters
   - Verify Info.plist has correct URL schemes
   - Rebuild the app after making changes

## Security Considerations

### Production Deployment

Before deploying to production:

1. **Enable Certificate Pinning**
   - Add certificate pinning for issuer/verifier connections
   - Update networking configuration

2. **Secure Storage**
   - Private keys are stored in device keychain/keystore
   - Credentials are stored in AsyncStorage (consider encryption)

3. **Network Security**
   - Remove `NSAllowsArbitraryLoads` from Info.plist
   - Configure Android Network Security Config

4. **Code Obfuscation**
   - Enable ProGuard for Android
   - Enable code obfuscation for iOS

## Project Structure

```
openid4vc-wallet/
├── src/
│   ├── api/              # API communication
│   ├── components/       # Reusable UI components
│   ├── crypto/           # Cryptographic operations
│   ├── navigation/       # Navigation configuration
│   ├── screens/          # Screen components
│   ├── services/         # Business logic services
│   │   ├── issuance/    # Credential issuance
│   │   ├── presentation/ # Credential presentation
│   │   └── storage/     # Data storage
│   ├── store/           # Redux state management
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── App.tsx          # Root component
├── android/             # Android native code
├── ios/                 # iOS native code
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript configuration
└── index.js            # Entry point
```

## Additional Resources

### OpenID4VC Specifications

- **OpenID4VCI**: https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html
- **OpenID4VP**: https://openid.net/specs/openid-4-verifiable-presentations-1_0.html
- **SD-JWT VC**: https://datatracker.ietf.org/doc/draft-ietf-oauth-sd-jwt-vc/

### React Native Documentation

- **React Native**: https://reactnative.dev/
- **React Navigation**: https://reactnavigation.org/
- **Redux Toolkit**: https://redux-toolkit.js.org/

## Support

For issues or questions:

1. Check the troubleshooting section above
2. Review React Native documentation
3. Check the OpenID4VC specifications
4. Review project issues and discussions

## License

This project is provided as-is for testing and development purposes.

---

**Last Updated**: January 2026
**React Native Version**: 0.73.2
**Minimum iOS**: 13.0
**Minimum Android**: API 24 (Android 7.0)
