// Type definitions for credentials

export type CredentialFormat = 'vc+sd-jwt' | 'jwt_vc_json' | 'mso_mdoc';

export interface StoredCredential {
  id: string;
  format: CredentialFormat;
  credential: string; // Raw credential (JWT, SD-JWT, or CBOR)
  type: string;
  issuer: string;
  issuedAt: number;
  expiresAt?: number;
  claims: Record<string, any>;
  keyId: string; // Associated key used for binding
  metadata: CredentialMetadata;
}

export interface CredentialMetadata {
  issuerName?: string;
  credentialName?: string;
  backgroundColor?: string;
  textColor?: string;
  logo?: string;
}

export interface Claim {
  name: string;
  value: any;
  disclosed: boolean;
}
