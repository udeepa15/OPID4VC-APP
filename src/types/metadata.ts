// Type definitions for metadata discovery

export interface WellKnownMetadata {
  issuer?: IssuerMetadata;
  authServer?: AuthServerMetadata;
}

export interface IssuerMetadata {
  credential_issuer: string;
  credential_endpoint: string;
  authorization_servers?: string[];
  credential_configurations_supported: Record<string, any>;
  display?: any[];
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
}
