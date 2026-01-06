// Type definitions for OpenID4VCI (Issuance)

export interface CredentialOffer {
  credential_issuer: string;
  credential_configuration_ids: string[];
  grants?: {
    authorization_code?: {
      issuer_state?: string;
      authorization_server?: string;
    };
    'urn:ietf:params:oauth:grant-type:pre-authorized_code'?: {
      'pre-authorized_code': string;
      tx_code?: TxCodeMetadata;
      authorization_server?: string;
    };
  };
}

export interface TxCodeMetadata {
  input_mode?: 'numeric' | 'text';
  length?: number;
  description?: string;
}

export interface IssuerMetadata {
  credential_issuer: string;
  credential_endpoint: string;
  authorization_servers?: string[];
  credential_configurations_supported: Record<string, CredentialConfiguration>;
  display?: DisplayMetadata[];
}

export interface CredentialConfiguration {
  format: string;
  scope?: string;
  cryptographic_binding_methods_supported?: string[];
  credential_signing_alg_values_supported?: string[];
  proof_types_supported?: Record<string, ProofTypeMetadata>;
  display?: CredentialDisplayMetadata[];
  vct?: string; // For SD-JWT VC
  doctype?: string; // For mDL
  claims?: Record<string, ClaimMetadata>;
}

export interface ProofTypeMetadata {
  proof_signing_alg_values_supported?: string[];
}

export interface CredentialDisplayMetadata {
  name?: string;
  locale?: string;
  logo?: LogoMetadata;
  description?: string;
  background_color?: string;
  text_color?: string;
}

export interface LogoMetadata {
  uri?: string;
  alt_text?: string;
}

export interface ClaimMetadata {
  mandatory?: boolean;
  value_type?: string;
  display?: ClaimDisplayMetadata[];
}

export interface ClaimDisplayMetadata {
  name?: string;
  locale?: string;
}

export interface DisplayMetadata {
  name?: string;
  locale?: string;
}

export interface AuthServerMetadata {
  issuer: string;
  authorization_endpoint?: string;
  token_endpoint: string;
  jwks_uri?: string;
  scopes_supported?: string[];
  response_types_supported?: string[];
  grant_types_supported?: string[];
  code_challenge_methods_supported?: string[];
  dpop_signing_alg_values_supported?: string[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
  c_nonce?: string;
  c_nonce_expires_in?: number;
  authorization_details?: AuthorizationDetail[];
}

export interface AuthorizationDetail {
  type: string;
  credential_configuration_id?: string;
  credential_identifiers?: string[];
}

export interface CredentialRequest {
  format?: string;
  credential_configuration_id?: string;
  credential_identifier?: string;
  proofs?: {
    jwt?: string[];
  };
}

export interface CredentialResponse {
  credential?: string;
  credentials?: string[];
  c_nonce?: string;
  c_nonce_expires_in?: number;
  notification_id?: string;
}

export interface PKCEParams {
  codeVerifier: string;
  codeChallenge: string;
}
