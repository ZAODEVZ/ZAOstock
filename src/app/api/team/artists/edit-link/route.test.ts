import { describe, it, expect, vi, beforeEach } from 'vitest';

// The edit link is the act's own credential (src/lib/api/redact.ts). These
// tests pin that only a team member gets it, that an existing token is reused
// and never rotated, that a missing one is made and saved, and that the path
// points at the act's own page.

const { getSupabaseAdmin, getStockTeamMember, logActivity } = vi.hoisted(() => ({
  getSupabaseAdmin: vi.fn(),
  getStockTeamMember: vi.fn(),
  logActivity: vi.fn(),
}));
vi.mock('@/lib/db/supabase', () => ({ getSupabaseAdmin }));
vi.mock('@/lib/auth/session', () => ({ getStockTeamMember }));
vi.mock('@/lib/log-activity', () => ({ logActivity, logFieldChanges: vi.fn() }));

import { POST } from './route';

const ID = '00000000-0000-4000-8000-000000000001';

function call(body: unknown) {
  const req = {
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
    text: async () => JSON.stringify(body),
    nextUrl: new URL('http://localhost/api/team/artists/edit-link'),
    url: 'http://localhost/api/team/artists/edit-link',
  } as unknown as Parameters<typeof POST>[0];
  return POST(req);
}

function stub(row: { id: string; name: string; claim_token: string | null } | null) {
  const written: { update?: Record<string, unknown> } = {};
  getSupabaseAdmin.mockReturnValue({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
      update: (u: Record<string, unknown>) => {
        written.update = u;
        return { eq: async () => ({ error: null }) };
      },
    }),
  });
  return written;
}

beforeEach(() => {
  vi.clearAllMocks();
  getStockTeamMember.mockResolvedValue({ memberId: 'member-1' });
});

describe('POST /api/team/artists/edit-link', () => {
  it('refuses anyone who is not on the team', async () => {
    getStockTeamMember.mockResolvedValue(null);
    stub({ id: ID, name: 'Test Act', claim_token: 'abcd1234' });
    const res = await call({ id: ID });
    expect(res.status).toBe(401);
  });

  it('reuses an existing token and never rotates it', async () => {
    const written = stub({ id: ID, name: 'Test Act', claim_token: 'abcd1234' });
    const res = await call({ id: ID });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ path: '/artist/test-act?token=abcd1234' });
    expect(written.update).toBeUndefined();
  });

  it('makes and saves a token when the act has none', async () => {
    const written = stub({ id: ID, name: 'Test Act', claim_token: null });
    const res = await call({ id: ID });
    const { path } = (await res.json()) as { path: string };
    const token = String(written.update?.claim_token);
    expect(token).toMatch(/^[0-9a-f]{16}$/);
    expect(path).toBe(`/artist/test-act?token=${token}`);
  });

  it('logs the request without the token', async () => {
    stub({ id: ID, name: 'Test Act', claim_token: 'abcd1234' });
    await call({ id: ID });
    expect(logActivity).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(logActivity.mock.calls[0][0])).not.toContain('abcd1234');
  });

  it('answers 404 for an unknown artist and 400 for a bad id', async () => {
    stub(null);
    expect((await call({ id: ID })).status).toBe(404);
    expect((await call({ id: 'nope' })).status).toBe(400);
  });
});
