// Type definitions for OpenID4VP (Presentation)

export interface AuthorizationRequest {
  client_id: string;
  response_type: string;
  response_mode?: 'fragment' | 'direct_post' | 'direct_post.jwt';
  response_uri?: string;
  nonce: string;
  state?: string;
  dcql_query?: DCQLQuery;
  presentation_definition?: any; // Legacy DIF PE
  client_metadata?: ClientMetadata;
  request?: string; // JWT request object
  request_uri?: string;
}

export interface DCQLQuery {
  credentials: CredentialQuery[];
}

export interface CredentialQuery {
  id: string;
  format: string;
  meta?: CredentialQueryMeta;
  claims?: ClaimQuery[];
}

export interface CredentialQueryMeta {
  vct_values?: string[];
  doctype_value?: string;
  [key: string]: any;
}

export interface ClaimQuery {
  path: string[];
  values?: any[];
  purpose?: string;
}

export interface ClientMetadata {
  jwks?: {
    keys: JsonWebKey[];
  };
  jwks_uri?: string;
  client_name?: string;
  logo_uri?: string;
  policy_uri?: string;
  tos_uri?: string;
  vp_formats?: Record<string, any>;
}

export interface PresentationSubmission {
  id: string;
  definition_id: string;
  descriptor_map: DescriptorMap[];
}

export interface DescriptorMap {
  id: string;
  format: string;
  path: string;
  path_nested?: DescriptorMap;
}

export interface VPToken {
  vp_token: string | string[];
  presentation_submission: PresentationSubmission;
}

export interface MatchedCredential {
  credentialId: string;
  queryId: string;
  format: string;
  requestedClaims: string[];
  availableClaims: Record<string, any>;
}
