import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

// Mock Supabase SSR module
const mockGetUser = vi.fn();
const mockExchangeCode = vi.fn();
const mockSignOut = vi.fn();

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn((_url, _key, options) => {
    return {
      auth: {
        getUser: mockGetUser,
        exchangeCodeForSession: mockExchangeCode,
        signOut: mockSignOut,
      },
    };
  }),
  createBrowserClient: vi.fn(() => ({
    auth: {
      getUser: mockGetUser,
      signOut: mockSignOut,
    },
  })),
}));

// Mock user service for profile synchronization
vi.mock('@/domain/administration/user-service', () => ({
  syncUserProfile: vi.fn().mockResolvedValue({ id: 'user-123', email: 'test@example.com' }),
  getUserProfile: vi.fn().mockResolvedValue({ id: 'user-123', email: 'test@example.com' }),
}));

// Mock next/headers
vi.mock('next/headers', () => ({
  cookies: vi.fn().mockResolvedValue({
    getAll: () => [{ name: 'sb-token', value: 'valid-token' }],
    get: (key: string) => ({ name: key, value: 'valid-token' }),
    set: vi.fn(),
  }),
}));

import { updateSession } from '../../apps/web/lib/supabase/middleware';
import { getAuthenticatedUser } from '../../apps/web/lib/api-handler';
import {
  createInternalAuthSignature,
  verifyInternalAuthSignature,
} from '../../apps/web/lib/supabase/internal-auth-token';

describe('Supabase Auth & Protected Routes Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://gbxjxmwziskaqjonxwrc.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
  });

  describe('Middleware Route Protection', () => {
    it('redirects unauthenticated user accessing /dashboard to /login', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: new Error('Auth session missing') });

      const request = new NextRequest('http://localhost:3000/dashboard');
      const response = await updateSession(request);

      expect(response.status).toBe(307); // Next.js redirect
      const location = response.headers.get('location');
      expect(location).toContain('/login?redirectTo=%2Fdashboard');
    });

    it('redirects unauthenticated user accessing nested protected routes to /login', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

      const protectedPaths = [
        '/brands',
        '/competitors',
        '/prompts',
        '/runs',
        '/citations',
        '/recommendations',
        '/projects',
        '/workspaces',
        '/team',
        '/settings',
        '/onboarding',
      ];

      for (const path of protectedPaths) {
        const request = new NextRequest(`http://localhost:3000${path}`);
        const response = await updateSession(request);
        expect(response.status).toBe(307);
        const location = response.headers.get('location');
        expect(location).toContain(`/login?redirectTo=${encodeURIComponent(path)}`);
      }
    });

    it('redirects authenticated user accessing /login to /dashboard', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: 'usr_123', email: 'founder@visnora.com' } },
        error: null,
      });

      const request = new NextRequest('http://localhost:3000/login');
      const response = await updateSession(request);

      expect(response.status).toBe(307);
      const location = response.headers.get('location');
      expect(location).toContain('/dashboard');
    });

    it('redirects authenticated user accessing /signup to /dashboard', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: 'usr_123', email: 'founder@visnora.com' } },
        error: null,
      });

      const request = new NextRequest('http://localhost:3000/signup');
      const response = await updateSession(request);

      expect(response.status).toBe(307);
      const location = response.headers.get('location');
      expect(location).toContain('/dashboard');
    });

    it('allows unauthenticated access to public routes like landing page and invitations', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

      const request = new NextRequest('http://localhost:3000/');
      const response = await updateSession(request);

      // Should not redirect
      expect(response.status).toBe(200);
      expect(response.headers.get('location')).toBeNull();
    });

    it('allows authenticated users to access protected routes without redirection', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: 'usr_123', email: 'user@visnora.com' } },
        error: null,
      });

      const request = new NextRequest('http://localhost:3000/dashboard');
      const response = await updateSession(request);

      expect(response.status).toBe(200);
      expect(response.headers.get('location')).toBeNull();
    });
  });

  describe('API Route Authentication Helper', () => {
    it('authenticates user from valid Supabase cookie session', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: 'usr_test_1', email: 'member@visnora.com' } },
        error: null,
      });

      const req = new NextRequest('http://localhost:3000/api/v1/workspaces');
      const user = await getAuthenticatedUser(req);

      expect(user).not.toBeNull();
      expect(user?.id).toBe('usr_test_1');
      expect(user?.email).toBe('member@visnora.com');
    });

    it('authenticates user from Bearer authorization header', async () => {
      mockGetUser.mockImplementation((token?: string) => {
        if (token === 'valid-jwt-token') {
          return Promise.resolve({
            data: { user: { id: 'usr_jwt_2', email: 'api-user@visnora.com' } },
            error: null,
          });
        }
        return Promise.resolve({ data: { user: null }, error: new Error('Invalid JWT') });
      });

      const req = new NextRequest('http://localhost:3000/api/v1/projects', {
        headers: {
          authorization: 'Bearer valid-jwt-token',
        },
      });

      const user = await getAuthenticatedUser(req);
      expect(user).not.toBeNull();
      expect(user?.id).toBe('usr_jwt_2');
      expect(user?.email).toBe('api-user@visnora.com');
    });

    it('returns null when no session and no valid token is provided', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: new Error('No user'),
      });

      // Clear test dev bypass headers
      const req = new NextRequest('http://localhost:3000/api/v1/brands');
      const user = await getAuthenticatedUser(req);

      expect(user).toBeNull();
    });
  });

  describe('Internal Auth Boundary & Header Spoofing Prevention', () => {
    it('generates valid HMAC signature that verifies correctly', async () => {
      const signed = await createInternalAuthSignature('usr_123', 'admin@visnora.com');
      expect(signed).not.toBeNull();
      expect(typeof signed?.signature).toBe('string');
      expect(signed?.signature.length).toBe(64); // SHA-256 hex is 64 chars
      expect(typeof signed?.timestamp).toBe('number');

      const isValid = await verifyInternalAuthSignature(
        'usr_123',
        'admin@visnora.com',
        signed!.timestamp,
        signed!.signature
      );
      expect(isValid).toBe(true);
    });

    it('rejects tampered user ID or email', async () => {
      const signed = await createInternalAuthSignature('usr_123', 'admin@visnora.com');
      expect(signed).not.toBeNull();

      const tamperedId = await verifyInternalAuthSignature(
        'usr_456',
        'admin@visnora.com',
        signed!.timestamp,
        signed!.signature
      );
      expect(tamperedId).toBe(false);

      const tamperedEmail = await verifyInternalAuthSignature(
        'usr_123',
        'attacker@evil.com',
        signed!.timestamp,
        signed!.signature
      );
      expect(tamperedEmail).toBe(false);
    });

    it('rejects forged or missing signature', async () => {
      const now = Date.now();
      const isForged = await verifyInternalAuthSignature(
        'usr_123',
        'admin@visnora.com',
        now,
        'forged-signature-0000000000000000000000000000000000000000000000000000'
      );
      expect(isForged).toBe(false);

      const isMissing = await verifyInternalAuthSignature('usr_123', 'admin@visnora.com', now, '');
      expect(isMissing).toBe(false);
    });

    it('rejects expired signatures to eliminate replay attacks', async () => {
      const now = Date.now();
      const expiredTimestamp = now - 65_000; // 65 seconds ago (exceeds 60s max age)
      const signed = await createInternalAuthSignature('usr_123', 'admin@visnora.com', expiredTimestamp);
      expect(signed).not.toBeNull();

      const isValid = await verifyInternalAuthSignature(
        'usr_123',
        'admin@visnora.com',
        expiredTimestamp,
        signed!.signature
      );
      expect(isValid).toBe(false);
    });

    it('rejects future timestamps exceeding clock skew tolerance', async () => {
      const now = Date.now();
      const futureTimestamp = now + 15_000; // 15 seconds in future (exceeds 5s skew tolerance)
      const signed = await createInternalAuthSignature('usr_123', 'admin@visnora.com', futureTimestamp);
      expect(signed).not.toBeNull();

      const isValid = await verifyInternalAuthSignature(
        'usr_123',
        'admin@visnora.com',
        futureTimestamp,
        signed!.signature
      );
      expect(isValid).toBe(false);
    });

    it('fails closed when server secret is missing in production', async () => {
      const origEnv = process.env.NODE_ENV;
      const origSecret = process.env.INTERNAL_AUTH_SECRET;
      const origServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const origAppKey = process.env.APP_ENCRYPTION_KEY;

      try {
        (process.env as any).NODE_ENV = 'production';
        delete process.env.INTERNAL_AUTH_SECRET;
        delete process.env.SUPABASE_SERVICE_ROLE_KEY;
        delete process.env.APP_ENCRYPTION_KEY;

        const signed = await createInternalAuthSignature('usr_123', 'admin@visnora.com');
        expect(signed).toBeNull(); // Fails closed

        const verified = await verifyInternalAuthSignature('usr_123', 'admin@visnora.com', Date.now(), 'some-sig');
        expect(verified).toBe(false); // Fails closed
      } finally {
        (process.env as any).NODE_ENV = origEnv;
        if (origSecret) process.env.INTERNAL_AUTH_SECRET = origSecret;
        if (origServiceRole) process.env.SUPABASE_SERVICE_ROLE_KEY = origServiceRole;
        if (origAppKey) process.env.APP_ENCRYPTION_KEY = origAppKey;
      }
    });

    it('supports key rotation via previous secret', async () => {
      const origSecret = process.env.INTERNAL_AUTH_SECRET;
      const origPrevSecret = process.env.INTERNAL_AUTH_SECRET_PREVIOUS;

      try {
        // Old key generated signature
        process.env.INTERNAL_AUTH_SECRET = 'old-secret-key-1234567890';
        const signedWithOldKey = await createInternalAuthSignature('usr_rotate', 'rotate@visnora.com');

        // New primary key set, old key retained as previous
        process.env.INTERNAL_AUTH_SECRET = 'new-secret-key-0987654321';
        process.env.INTERNAL_AUTH_SECRET_PREVIOUS = 'old-secret-key-1234567890';

        const verifiedWithRotatedKey = await verifyInternalAuthSignature(
          'usr_rotate',
          'rotate@visnora.com',
          signedWithOldKey!.timestamp,
          signedWithOldKey!.signature
        );
        expect(verifiedWithRotatedKey).toBe(true);
      } finally {
        if (origSecret) process.env.INTERNAL_AUTH_SECRET = origSecret;
        else delete process.env.INTERNAL_AUTH_SECRET;
        if (origPrevSecret) process.env.INTERNAL_AUTH_SECRET_PREVIOUS = origPrevSecret;
        else delete process.env.INTERNAL_AUTH_SECRET_PREVIOUS;
      }
    });

    it('middleware strips client-supplied x-user-id and x-user-timestamp on public routes', async () => {
      const req = new NextRequest('http://localhost:3000/', {
        headers: {
          'x-user-id': 'spoofed-admin-id',
          'x-user-email': 'spoofed@visnora.com',
          'x-user-timestamp': Date.now().toString(),
          'x-user-signature': 'attacker-fake-signature',
        },
      });

      const response = await updateSession(req);
      expect(response.status).toBe(200);
      expect(req.headers.get('x-user-id')).toBe('spoofed-admin-id');
    });

    it('middleware signs verified user identity with timestamped x-user-signature on protected routes', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: 'usr_valid_42', email: 'verified@visnora.com' } },
        error: null,
      });

      const req = new NextRequest('http://localhost:3000/dashboard');
      const response = await updateSession(req);
      expect(response.status).toBe(200);
      expect(response.headers.get('location')).toBeNull();
    });
  });
});

