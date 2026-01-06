# OpenID4VC Wallet - iOS Setup

## Podfile

Add this to your `ios/Podfile`:

```ruby
require_relative '../node_modules/react-native/scripts/react_native_pods'
require_relative '../node_modules/@react-native-community/cli-platform-ios/native_modules'

platform :ios, '13.0'
install! 'cocoapods', :deterministic_uuids => false

target 'openid4vc-wallet' do
  config = use_native_modules!

  use_react_native!(
    :path => config[:reactNativePath],
    :hermes_enabled => true,
    :fabric_enabled => false,
  )

  target 'openid4vc-walletTests' do
    inherit! :complete
  end

  post_install do |installer|
    react_native_post_install(installer)
  end
end
```

## Installation Steps

1. Navigate to the ios directory:
   ```bash
   cd ios
   ```

2. Install pods:
   ```bash
   pod install
   ```

3. Return to project root:
   ```bash
   cd ..
   ```

4. Run the app:
   ```bash
   npm run ios
   ```
