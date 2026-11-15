/**
 * Visnora — Cryptographic Internal Verification Token
 *
 * Establishes an unforgeable, replay-resistant trust boundary between Next.js
 * Edge Middleware and Server Components / Server Actions.
 *
 * Security Guarantees:
 * 1. Client-supplied identity headers (x-user-id, x-user-email, x-user-timestamp, x-user-signature)
 *    are ALWAYS untrusted and unconditionally stripped by middleware at request ingress.
 * 2. Downstream Server Components ONLY trust forwarded headers if the HMAC-SHA256
 *    signature validates against the server secret within an active 60-second replay window.
 * 3. In production, missing server secrets fail closed (never trusts unsigned headers).
 * 4. Supports zero-downtime key rotation via primary and previous secret keys.
 */

const MAX_SIGNATURE_AGE_MS = 60_000; // 60-second maximum lifespan for in-flight requests
const CLOCK_SKEW_TOLERANCE_MS = 5_000; // 5-second clock skew tolerance

/**
 * Resolves the server-side secrets for HMAC signing and verification.
 * In production, fails closed if no secret is configured.
 */
function getSecretKeys(): { primary: string; previous?: string } | null {
  const primary =
    process.env.INTERNAL_AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.APP_ENCRYPTION_KEY;

  if (!primary) {
    if (process.env.NODE_ENV === 'production') {
      // Fail closed in production: Never use default keys
      return null;
    }
    // Safe mock secret for local test/dev environments only
    return { primary: 'visnora-dev-mock-internal-boundary-key-hardening' };
  }

  const previous = process.env.INTERNAL_AUTH_SECRET_PREVIOUS;
  return { primary, previous: previous || undefined };
}

/**
 * Computes raw HMAC-SHA256 signature for the given payload string and secret.
 */
async function computeHmac(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Constant-time equality comparison to prevent timing attacks.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Creates a timestamped HMAC-SHA256 signature for verified user identity.
 * Payload covers: `${userId}:${email}:${timestamp}`.
 */
export async function createInternalAuthSignature(
  userId: string,
  email: string,
  timestamp: number = Date.now()
): Promise<{ signature: string; timestamp: number } | null> {
  const keys = getSecretKeys();
  if (!keys) {
    return null; // Fail-closed: cannot sign without server secret
  }

  const payload = `${userId}:${email}:${timestamp}`;
  const signature = await computeHmac(keys.primary, payload);
  return { signature, timestamp };
}

/**
 * Verifies a timestamped HMAC-SHA256 signature.
 * Enforces:
 * 1. Secret availability (fails closed).
 * 2. Replay window: timestamp must be within [now - 60s, now + 5s].
 * 3. Cryptographic signature validity against primary (or previous rotation) secret.
 */
export async function verifyInternalAuthSignature(
  userId: string,
  email: string,
  timestampStr: string | number,
  signature: string
): Promise<boolean> {
  if (!userId || !timestampStr || !signature) {
    return false;
  }

  const timestamp = typeof timestampStr === 'number' ? timestampStr : Number(timestampStr);
  if (!Number.isFinite(timestamp)) {
    return false;
  }

  const now = Date.now();
  // Reject future timestamps exceeding clock skew tolerance or expired timestamps
  if (timestamp > now + CLOCK_SKEW_TOLERANCE_MS || timestamp < now - MAX_SIGNATURE_AGE_MS) {
    return false;
  }

  const keys = getSecretKeys();
  if (!keys) {
    return false; // Fail-closed in production if secret missing
  }

  const payload = `${userId}:${email}:${timestamp}`;

  // 1. Verify against primary secret
  try {
    const expected = await computeHmac(keys.primary, payload);
    if (timingSafeEqual(expected, signature)) {
      return true;
    }

    // 2. Verify against previous secret during active rotation window
    if (keys.previous) {
      const expectedPrev = await computeHmac(keys.previous, payload);
      if (timingSafeEqual(expectedPrev, signature)) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}
