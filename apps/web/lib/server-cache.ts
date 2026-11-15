import { cache } from 'react';
import { headers } from 'next/headers';
import { createClient } from './supabase/server';
import { verifyInternalAuthSignature } from './supabase/internal-auth-token';
import { getOrganizationsForUser } from '@/domain/organizations/service';
import { getProjects } from '@/domain/projects/service';
import { getBrands } from '@/domain/ai-visibility/brand-service';

/**
 * Request-scoped cached current user lookup.
 * Calling this across layout and multiple page components in the same request
 * will only query Supabase Auth once.
 * Accelerates auth lookup using verified middleware request headers when present.
 */
export const getCurrentUser = cache(async () => {
  try {
    const headerList = await headers();
    const verifiedUserId = headerList.get('x-user-id');
    const verifiedUserEmail = headerList.get('x-user-email') || '';
    const verifiedUserName = headerList.get('x-user-name');
    const signature = headerList.get('x-user-signature');
    const timestamp = headerList.get('x-user-timestamp');

    // Security Verification: ONLY trust middleware-forwarded identity headers if they carry
    // a valid HMAC-SHA256 signature generated with the server-side secret within the active 60s window.
    // Client-supplied, expired, or forged headers without a valid signature are strictly ignored.
    if (
      verifiedUserId &&
      signature &&
      timestamp &&
      (await verifyInternalAuthSignature(verifiedUserId, verifiedUserEmail, timestamp, signature))
    ) {
      return {
        id: verifiedUserId,
        email: verifiedUserEmail,
        user_metadata: {
          full_name: verifiedUserName ? decodeURIComponent(verifiedUserName) : undefined,
        },
        app_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as any;
    }

    // Fall back to authenticating with Supabase Auth directly
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data?.user || null;
  } catch (err) {
    return null;
  }
});

/**
 * Request-scoped cached organizations for a user.
 * Eliminates redundant database round trips between layout and page components.
 */
export const getCachedOrganizations = cache(async (userId: string) => {
  if (!userId || userId === '00000000-0000-0000-0000-000000000001') {
    return [];
  }
  try {
    return await getOrganizationsForUser(userId);
  } catch (err) {
    return [];
  }
});

/**
 * Request-scoped cached projects for an organization.
 * Skips redundant membership re-verification query since caller already verified membership.
 */
export const getCachedProjects = cache(async (organizationId: string, userId: string = '00000000-0000-0000-0000-000000000001') => {
  if (!organizationId || organizationId === 'demo-org') {
    return [];
  }
  try {
    return await getProjects(organizationId, undefined, userId, true);
  } catch (err) {
    return [];
  }
});

/**
 * Request-scoped cached brands for an organization.
 */
export const getCachedBrands = cache(async (organizationId: string, projectId?: string) => {
  if (!organizationId || organizationId === 'demo-org') {
    return [];
  }
  try {
    return await getBrands(organizationId, projectId);
  } catch (err) {
    return [];
  }
});
