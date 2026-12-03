/**
 * Real Web Crypto API AES-256-GCM Vault Cryptographic Engine
 * Provides password-derived AES-GCM 256-bit encryption/decryption with PBKDF2 (100,000 iterations).
 * Strictly zero unencrypted persistence.
 */

export interface VaultItem {
  id: string;
  userId?: string;
  type: 'note' | 'media';
  title: string;
  date: string;
  // Encrypted bundle stored in Firestore or RAM
  encryptedPayload: string; // hex
  iv: string; // hex (12 bytes for AES-GCM)
  salt: string; // hex (16 bytes for PBKDF2)
  size: string;
  mediaType?: 'image' | 'video';
  schemaVersion?: number;
}

export interface DecryptedVaultNote {
  id: string;
  type: 'note';
  title: string;
  date: string;
  content: string;
  size: string;
}

export interface DecryptedVaultMedia {
  id: string;
  type: 'media';
  title: string;
  date: string;
  mediaType: 'image' | 'video';
  mimeType: string;
  dataUrl: string;
  size: string;
}

export type DecryptedVaultItem = DecryptedVaultNote | DecryptedVaultMedia;

function arrayBufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function hexToArrayBuffer(hex: string): ArrayBuffer {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes.buffer;
}

async function deriveAes256GcmKey(password: string, saltBytes: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptWithAesGcm(
  plaintext: string,
  password: string
): Promise<{ ciphertextHex: string; ivHex: string; saltHex: string }> {
  const enc = new TextEncoder();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit standard IV for AES-GCM
  const key = await deriveAes256GcmKey(password, salt);

  const ciphertextBuf = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv
    },
    key,
    enc.encode(plaintext)
  );

  return {
    ciphertextHex: arrayBufferToHex(ciphertextBuf),
    ivHex: arrayBufferToHex(iv.buffer),
    saltHex: arrayBufferToHex(salt.buffer)
  };
}

export async function decryptWithAesGcm(
  ciphertextHex: string,
  ivHex: string,
  saltHex: string,
  password: string
): Promise<string> {
  const salt = new Uint8Array(hexToArrayBuffer(saltHex));
  const iv = new Uint8Array(hexToArrayBuffer(ivHex));
  const ciphertextBuf = hexToArrayBuffer(ciphertextHex);

  const key = await deriveAes256GcmKey(password, salt);
  const decryptedBuf = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv
    },
    key,
    ciphertextBuf
  );

  const dec = new TextDecoder();
  return dec.decode(decryptedBuf);
}
