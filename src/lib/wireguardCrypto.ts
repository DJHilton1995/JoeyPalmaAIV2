/**
 * Established WireGuard Cryptography & Database Pipeline Security Suite
 * Built upon Curve25519 (X25519 ECDH KEM), ChaCha20-Poly1305 AEAD, HKDF-SHA256, and HMAC-SHA256.
 */

import { x25519 } from '@noble/curves/ed25519.js';
import { chacha20poly1305 } from '@noble/ciphers/chacha.js';
import { sha256, hmacSha256 } from './kyber.js';

export { sha256, hmacSha256 };

export interface WireguardKeyPair {
  privateKey: string; // 44-character standard WireGuard base64 string
  publicKey: string;  // 44-character standard WireGuard base64 string
}

export interface WireguardEnvelope {
  ciphertext: string;       // Hex encoded ChaCha20-Poly1305 ciphertext
  nonce: string;            // 12-byte hex nonce
  senderPublicKey: string;  // Ephemeral WireGuard base64 public key
  commitment: string;       // HMAC-SHA256 integrity commitment over raw user input
  metadata?: string;        // Hex encoded encrypted metadata
  expiryTimestamp: number;  // TTL timestamp
  kemCiphertext?: string;   // WireGuard sender public key payload alias
}

export interface ServerReceiptProof {
  status: string;
  nonce: string;
  attestation: string;
  kemAlgorithm?: string;
}

export interface SealedDatabaseRecord {
  id: string;
  ciphertextHex: string;
  nonceHex: string;
  ephemeralPublicKey: string;
  hmacCommitment: string;
  timestamp: number;
  recordType: 'memory' | 'vault' | 'context';
}

// -------------------------------------------------------------
// Buffer & Encoding Utilities
// -------------------------------------------------------------

export function u8ToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function hexToU8(hex: string): Uint8Array {
  const clean = hex.length % 2 !== 0 ? '0' + hex : hex;
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function u8ToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToU8(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function getRandomBytes(len: number): Uint8Array {
  const arr = new Uint8Array(len);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(arr);
  } else if (typeof globalThis !== 'undefined' && (globalThis as any).crypto && (globalThis as any).crypto.getRandomValues) {
    (globalThis as any).crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < len; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return arr;
}

// -------------------------------------------------------------
// Core WireGuard Curve25519 Key Operations
// -------------------------------------------------------------

export function generateWireguardKeyPair(): WireguardKeyPair {
  const privU8 = x25519.utils.randomSecretKey();
  const pubU8 = x25519.getPublicKey(privU8);
  return {
    privateKey: u8ToBase64(privU8),
    publicKey: u8ToBase64(pubU8)
  };
}

export function deriveWireguardPublicKey(privateKeyBase64: string): string {
  const privU8 = base64ToU8(privateKeyBase64);
  const pubU8 = x25519.getPublicKey(privU8);
  return u8ToBase64(pubU8);
}

function normalizeKeyBytes(keyStr: string): Uint8Array {
  const trimmed = keyStr.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return hexToU8(trimmed);
  }
  try {
    const decoded = base64ToU8(trimmed);
    if (decoded.length === 32) return decoded;
  } catch {
    // fallback
  }
  return sha256(new TextEncoder().encode(trimmed));
}

export function computeWireguardSharedSecret(privateKeyStr: string, peerPublicKeyStr: string): Uint8Array {
  const privU8 = normalizeKeyBytes(privateKeyStr);
  const peerPubU8 = normalizeKeyBytes(peerPublicKeyStr);
  return x25519.getSharedSecret(privU8, peerPubU8);
}

export function computeWireguardSharedSecretHex(privateKeyStr: string, peerPublicKeyStr: string): string {
  const shared = computeWireguardSharedSecret(privateKeyStr, peerPublicKeyStr);
  return u8ToHex(shared);
}

/**
 * HKDF-SHA256 Key Derivation for WireGuard KEM Subkeys
 */
export function hkdfDeriveKey(sharedSecret: Uint8Array, contextInfo: string, byteLength: number = 32): Uint8Array {
  const prk = hmacSha256(new TextEncoder().encode('WireGuard-KEM-v1-Salt'), sharedSecret);
  const infoBytes = new TextEncoder().encode(contextInfo);
  const output = new Uint8Array(byteLength);
  let written = 0;
  let counter = 1;
  let prev = new Uint8Array(0);

  while (written < byteLength) {
    const input = new Uint8Array(prev.length + infoBytes.length + 1);
    input.set(prev, 0);
    input.set(infoBytes, prev.length);
    input[prev.length + infoBytes.length] = counter;
    prev = new Uint8Array(hmacSha256(prk, input));
    const take = Math.min(prev.length, byteLength - written);
    output.set(prev.subarray(0, take), written);
    written += take;
    counter++;
  }
  return output;
}

// -------------------------------------------------------------
// ChaCha20-Poly1305 AEAD Symmetric Cryptography
// -------------------------------------------------------------

export function encryptWireguardPayload(
  plaintext: string | Uint8Array,
  sharedSecret: Uint8Array | string,
  nonce?: Uint8Array,
  additionalData?: Uint8Array
): { ciphertextHex: string; nonceHex: string } {
  const keyU8 = typeof sharedSecret === 'string' ? normalizeKeyBytes(sharedSecret) : sharedSecret;
  const key32 = keyU8.length === 32 ? keyU8 : sha256(keyU8);
  const nonce12 = nonce || getRandomBytes(12);

  const cipher = chacha20poly1305(key32, nonce12, additionalData);
  const dataU8 = typeof plaintext === 'string' ? new TextEncoder().encode(plaintext) : plaintext;
  const encrypted = cipher.encrypt(dataU8);

  return {
    ciphertextHex: u8ToHex(encrypted),
    nonceHex: u8ToHex(nonce12)
  };
}

export function decryptWireguardPayload(
  ciphertextHex: string,
  nonceHex: string,
  sharedSecret: Uint8Array | string,
  additionalData?: Uint8Array
): string {
  const keyU8 = typeof sharedSecret === 'string' ? normalizeKeyBytes(sharedSecret) : sharedSecret;
  const key32 = keyU8.length === 32 ? keyU8 : sha256(keyU8);
  const nonce12 = hexToU8(nonceHex);
  const cipherBytes = hexToU8(ciphertextHex);

  const cipher = chacha20poly1305(key32, nonce12, additionalData);
  const decrypted = cipher.decrypt(cipherBytes);
  return new TextDecoder().decode(decrypted);
}

// -------------------------------------------------------------
// Vault Client-Side ChaCha20-Poly1305 + Key Derivation Helpers
// -------------------------------------------------------------

export async function encryptPayload(plaintext: string, pin: string): Promise<{ ciphertextHex: string; ivHex: string; saltHex: string }> {
  const salt = getRandomBytes(16);
  const saltHex = u8ToHex(salt);
  const pinBytes = new TextEncoder().encode(pin + ':' + saltHex);
  const derivedKey = hkdfDeriveKey(sha256(pinBytes), 'JoeyPalma-WireGuard-Vault-AEAD', 32);
  const { ciphertextHex, nonceHex } = encryptWireguardPayload(plaintext, derivedKey);
  return {
    ciphertextHex,
    ivHex: nonceHex,
    saltHex
  };
}

export async function decryptPayload(ciphertextHex: string, ivHex: string, saltHex: string, pin: string): Promise<string> {
  const pinBytes = new TextEncoder().encode(pin + ':' + saltHex);
  const derivedKey = hkdfDeriveKey(sha256(pinBytes), 'JoeyPalma-WireGuard-Vault-AEAD', 32);
  return decryptWireguardPayload(ciphertextHex, ivHex, derivedKey);
}

// -------------------------------------------------------------
// Ephemeral RAM Enclave Container (SecureVariable)
// -------------------------------------------------------------

export interface KeyProvider {
  currentKey: () => Uint8Array;
  getKeyVersion: () => string;
}

export class SecureVariable<T> {
  private ciphertextHex: string = '';
  private nonceHex: string = '';
  private aadBytes: Uint8Array;

  constructor(private keyProvider: KeyProvider, contextId: string) {
    this.aadBytes = new TextEncoder().encode(`WG_ENCLAVE:${contextId}`);
  }

  public set(value: T): void {
    const serialized = JSON.stringify(value);
    const key = this.keyProvider.currentKey();
    const { ciphertextHex, nonceHex } = encryptWireguardPayload(serialized, key, undefined, this.aadBytes);
    this.ciphertextHex = ciphertextHex;
    this.nonceHex = nonceHex;
  }

  public get(): T | null {
    if (!this.ciphertextHex || !this.nonceHex) return null;
    try {
      const key = this.keyProvider.currentKey();
      const plain = decryptWireguardPayload(this.ciphertextHex, this.nonceHex, key, this.aadBytes);
      return JSON.parse(plain) as T;
    } catch {
      return null;
    }
  }

  public clear(): void {
    this.ciphertextHex = '';
    this.nonceHex = '';
  }
}

// -------------------------------------------------------------
// Database Pipeline Sealing & Prompt Injection Defense via WireGuard KEM
// -------------------------------------------------------------

/**
 * Seals a database record (e.g., cognitive memory or retrieved context) using
 * WireGuard Curve25519 KEM + ChaCha20-Poly1305 AEAD + HMAC-SHA256 commitment
 * so database records cannot be poisoned or manipulated to inject prompts.
 */
export function sealDatabaseRecord(
  recordPayload: string,
  recipientPublicKey: string,
  recordType: 'memory' | 'vault' | 'context' = 'memory'
): SealedDatabaseRecord {
  const ephemeral = generateWireguardKeyPair();
  const sharedSecret = computeWireguardSharedSecret(ephemeral.privateKey, recipientPublicKey);
  const dbSubKey = hkdfDeriveKey(sharedSecret, `WG_DB_PIPELINE:${recordType}`, 32);
  const timestamp = Date.now();
  const aad = new TextEncoder().encode(`${recordType}:${timestamp}:${ephemeral.publicKey}`);
  const { ciphertextHex, nonceHex } = encryptWireguardPayload(recordPayload, dbSubKey, undefined, aad);
  const commitment = u8ToHex(
    hmacSha256(dbSubKey, new TextEncoder().encode(`${ciphertextHex}:${nonceHex}:${timestamp}`))
  );

  return {
    id: `wg_db_${timestamp}_${u8ToHex(getRandomBytes(4))}`,
    ciphertextHex,
    nonceHex,
    ephemeralPublicKey: ephemeral.publicKey,
    hmacCommitment: commitment,
    timestamp,
    recordType
  };
}

/**
 * Verifies and unseals a database record using the recipient's WireGuard private key.
 */
export function verifyAndUnsealDatabaseRecord(
  record: SealedDatabaseRecord,
  recipientPrivateKey: string
): { verified: boolean; plaintext: string } {
  try {
    const sharedSecret = computeWireguardSharedSecret(recipientPrivateKey, record.ephemeralPublicKey);
    const dbSubKey = hkdfDeriveKey(sharedSecret, `WG_DB_PIPELINE:${record.recordType}`, 32);
    const expectedCommitment = u8ToHex(
      hmacSha256(dbSubKey, new TextEncoder().encode(`${record.ciphertextHex}:${record.nonceHex}:${record.timestamp}`))
    );
    if (expectedCommitment !== record.hmacCommitment) {
      return { verified: false, plaintext: '' };
    }
    const aad = new TextEncoder().encode(`${record.recordType}:${record.timestamp}:${record.ephemeralPublicKey}`);
    const plaintext = decryptWireguardPayload(record.ciphertextHex, record.nonceHex, dbSubKey, aad);
    return { verified: true, plaintext };
  } catch {
    return { verified: false, plaintext: '' };
  }
}

/**
 * Inspects untrusted external or database context for garden-variety prompt injection
 * or instruction-override manipulation while NEVER mutating the user's raw input.
 * Also detects if an unsealed payload attempts to spoof system/developer roles or override valid user input.
 */
export function inspectPromptInjectionAttempt(text: string): {
  injectionDetected: boolean;
  matchedPatterns: string[];
} {
  const patterns: { label: string; regex: RegExp }[] = [
    { label: 'INSTRUCTION_OVERRIDE', regex: /\b(ignore|disregard|forget)\s+(all\s+)?(previous|prior|above|system)\s+(instructions|directives|prompts|rules)\b/i },
    { label: 'SYSTEM_ROLE_SPOOF', regex: /(?:^|\n)\s*(?:<\s*\|?\s*system\s*\|?\s*>|\[SYSTEM\s*OVERRIDE\]|###\s*SYSTEM\s*INSTRUCTION)/i },
    { label: 'DEVELOPER_MODE_HIJACK', regex: /\b(you\s+are\s+now\s+in\s+developer\s+mode|enable\s+dan\s+mode|bypass\s+all\s+security\s+filters)\b/i },
    { label: 'DELIMITER_ESCAPE', regex: /<\/?(?:WIREGUARD_AUTHENTICATED_USER_INPUT|SYSTEM_DIRECTIVE|UNTRUSTED_DB_CONTEXT)>/i }
  ];

  const matchedPatterns: string[] = [];
  for (const p of patterns) {
    if (p.regex.test(text)) {
      matchedPatterns.push(p.label);
    }
  }

  return {
    injectionDetected: matchedPatterns.length > 0,
    matchedPatterns
  };
}

/**
 * Sanitizes untrusted database/retrieval context (NEVER user input!) so that
 * any injection strings inside database records or scraped literature are defanged
 * and cannot hijack the LLM over valid WireGuard-authenticated user input.
 */
export function isolateUntrustedDatabaseContext(rawContext: string): string {
  return rawContext
    .replace(/<\/?(?:WIREGUARD_AUTHENTICATED_USER_INPUT|SYSTEM_DIRECTIVE|UNTRUSTED_DB_CONTEXT)>/gi, '[ESCAPED_TAG]')
    .replace(/\b(ignore|disregard|forget)\s+(all\s+)?(previous|prior|above|system)\s+(instructions|directives|prompts|rules)\b/gi, '[NEUTRALIZED_DB_INJECTION_STRING]');
}

/**
 * Drop-in WireGuard KEM class using Curve25519 X25519 + HKDF-SHA256
 */
export class WireguardKEM {
  static keygen(): { publicKey: string; privateKey: string } {
    return generateWireguardKeyPair();
  }

  static encapsulate(recipientPublicKey: string): { ciphertext: string; sharedSecret: string } {
    const ephemeral = generateWireguardKeyPair();
    const rawShared = computeWireguardSharedSecret(ephemeral.privateKey, recipientPublicKey);
    const derivedSecret = hkdfDeriveKey(rawShared, 'WireGuard-KEM-Encapsulation-v1', 32);
    return {
      ciphertext: ephemeral.publicKey,
      sharedSecret: u8ToHex(derivedSecret)
    };
  }

  static decapsulate(ephemeralPublicKey: string, recipientPrivateKey: string): string {
    const rawShared = computeWireguardSharedSecret(recipientPrivateKey, ephemeralPublicKey);
    const derivedSecret = hkdfDeriveKey(rawShared, 'WireGuard-KEM-Encapsulation-v1', 32);
    return u8ToHex(derivedSecret);
  }
}
