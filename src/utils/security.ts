const HASH_SALT = 'syntax-rush-neu-v1::';

export function normalizeCallsign(input: string): string {
  return input.trim().replace(/\s+/g, ' ').slice(0, 24);
}

export function toUsernameKey(callsign: string): string {
  return normalizeCallsign(callsign)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

export function getAccountStorageKey(input: { callsign: string; oauthKey?: string }): string {
  if (input.oauthKey) {
    return input.oauthKey.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  }
  return toUsernameKey(input.callsign);
}

/**
 * Legacy deterministic hash retained strictly for backwards-compatible verification
 * and migration of older local accounts.
 */
export function hashSecret(callsign: string, secret: string): string {
  const normalizedUser = toUsernameKey(callsign);
  const payload = `${HASH_SALT}${normalizedUser}:${secret}`;

  let h1 = 0xdeadbeef ^ payload.length;
  let h2 = 0x41c6ce57 ^ payload.length;

  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h1 = (h1 << 13) | (h1 >>> 19);
    h2 = (h2 << 11) | (h2 >>> 21);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  const hi = (h2 >>> 0).toString(16).padStart(8, '0');
  const lo = (h1 >>> 0).toString(16).padStart(8, '0');
  return `${hi}${lo}`;
}

export function verifySecret(callsign: string, secret: string, expectedHash: string): boolean {
  if (!expectedHash) return false;
  return hashSecret(callsign, secret) === expectedHash;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashWithPbkdf2(secret: string, saltHex?: string): Promise<string> {
  const saltBytes = saltHex
    ? new Uint8Array((saltHex.match(/.{1,2}/g) || []).map((b) => parseInt(b, 16)))
    : window.crypto.getRandomValues(new Uint8Array(16));
  const usedSaltHex = saltHex ?? bytesToHex(saltBytes);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  return `pbkdf2$${usedSaltHex}$${bytesToHex(new Uint8Array(derivedBits))}`;
}

export async function hashPasswordSecure(secret: string): Promise<string> {
  try {
    const res = await fetch('/api/auth/password/hash', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: secret }),
    });
    if (res.ok) {
      const data = (await res.json()) as { hash?: string };
      if (data.hash && data.hash.startsWith('scrypt$')) {
        return data.hash;
      }
    }
  } catch {
    // Fallback to browser Web Crypto PBKDF2 when backend route is unavailable
  }

  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    return hashWithPbkdf2(secret);
  }
  throw new Error('Cryptographic password hashing is unavailable.');
}

export async function verifyPasswordSecure(
  callsign: string,
  secret: string,
  storedHash: string,
): Promise<boolean> {
  if (!storedHash) return false;

  if (storedHash.startsWith('scrypt$')) {
    try {
      const res = await fetch('/api/auth/password/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: secret, hash: storedHash }),
      });
      if (res.ok) {
        const data = (await res.json()) as { valid?: boolean };
        return Boolean(data.valid);
      }
    } catch {
      return false;
    }
    return false;
  }

  if (storedHash.startsWith('pbkdf2$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3 || !parts[1] || !parts[2]) return false;
    if (typeof window === 'undefined' || !window.crypto?.subtle) return false;
    const candidate = await hashWithPbkdf2(secret, parts[1]);
    if (candidate.length !== storedHash.length) return false;
    let diff = 0;
    for (let i = 0; i < candidate.length; i++) {
      diff |= candidate.charCodeAt(i) ^ storedHash.charCodeAt(i);
    }
    return diff === 0;
  }

  return verifySecret(callsign, secret, storedHash);
}
