/**
 * Client-Side WebCrypto AES-256-GCM Security & Consent Vault Utilities
 * Works alongside strict TLS 1.3 transport security enforced on Vercel edge.
 */

export interface Aes256Envelope {
  algorithm: 'AES-256-GCM';
  transport: 'TLS-1.3';
  iv: string;
  ciphertext: string;
  digest: string;
  timestamp: string;
}

export interface DpdpConsentRecord {
  essential: true;
  preferences: boolean;
  dpdpAccepted: boolean;
  updatedAt: string;
  jurisdiction: 'IN-DPDP-2023';
}

const CONSENT_STORAGE_KEY = 'gloux_dpdp_consent_v1';
const DEVICE_SALT_KEY = 'gloux_aes256_session_salt';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getOrCreateSessionSecret(): string {
  try {
    let secret = window.localStorage.getItem(DEVICE_SALT_KEY);
    if (!secret) {
      const rand = new Uint8Array(32);
      window.crypto.getRandomValues(rand);
      secret = bytesToBase64(rand);
      window.localStorage.setItem(DEVICE_SALT_KEY, secret);
    }
    return secret;
  } catch {
    return 'gloux-gx01-ephemeral-aes256-fallback-seed';
  }
}

async function deriveAes256GcmKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const originSeed = `${window.location.origin}::${getOrCreateSessionSecret()}`;
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(originSeed),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode('GLOUX_GX01_DPDP_AES256_SALT_V1'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptPayloadAes256<T>(payload: T): Promise<Aes256Envelope> {
  const serialized = JSON.stringify(payload);
  const enc = new TextEncoder();
  const data = enc.encode(serialized);

  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return {
      algorithm: 'AES-256-GCM',
      transport: 'TLS-1.3',
      iv: '',
      ciphertext: bytesToBase64(data),
      digest: 'unavailable-insecure-context',
      timestamp: new Date().toISOString(),
    };
  }

  const key = await deriveAes256GcmKey();
  const iv = new Uint8Array(12);
  window.crypto.getRandomValues(iv);

  const encryptedBuf = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  const cipherBytes = new Uint8Array(encryptedBuf);
  const digestBuf = await window.crypto.subtle.digest('SHA-256', cipherBytes);
  const digestHex = Array.from(new Uint8Array(digestBuf))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return {
    algorithm: 'AES-256-GCM',
    transport: 'TLS-1.3',
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(cipherBytes),
    digest: digestHex,
    timestamp: new Date().toISOString(),
  };
}

export async function decryptPayloadAes256<T>(envelope: Aes256Envelope): Promise<T | null> {
  try {
    if (!envelope.ciphertext || typeof window === 'undefined' || !window.crypto?.subtle) {
      return null;
    }
    if (!envelope.iv) {
      return JSON.parse(new TextDecoder().decode(base64ToBytes(envelope.ciphertext))) as T;
    }
    const key = await deriveAes256GcmKey();
    const iv = base64ToBytes(envelope.iv);
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    const decryptedBuf = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipherBytes
    );
    return JSON.parse(new TextDecoder().decode(decryptedBuf)) as T;
  } catch {
    return null;
  }
}

export async function saveEncryptedDpdpConsent(record: DpdpConsentRecord): Promise<Aes256Envelope> {
  const envelope = await encryptPayloadAes256(record);
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Storage restricted in private browsing
  }
  return envelope;
}

export async function loadEncryptedDpdpConsent(): Promise<DpdpConsentRecord | null> {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const envelope = JSON.parse(raw) as Aes256Envelope;
    return await decryptPayloadAes256<DpdpConsentRecord>(envelope);
  } catch {
    return null;
  }
}

export async function clearDpdpConsent(): Promise<void> {
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
}
