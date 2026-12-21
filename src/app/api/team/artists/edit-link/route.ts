import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getStockTeamMember } from '@/lib/auth/session';
import { getSupabaseAdmin } from '@/lib/db/supabase';
import { generateClaimToken, slugify } from '@/lib/artists';
import { logActivity } from '@/lib/log-activity';
import { parseJsonBody } from '@/lib/api/parse-json';

/**
 * POST /api/team/artists/edit-link - the act's own edit link, for the team to
 * send to that act privately.
 *
 * The link is /artist/<slug>?token=<claim_token>, the page that already lets
 * an act change its own genre, bio, photo, city and socials
 * (PATCH /api/artist-profile). Until now only acts that came in through the
 * cypher or rider forms ever got one, so most of the lineup had no way to
 * edit their own page (2026-12-19: an act asked to change its genre and could
 * not).
 *
 * Why a team member may see the token here when GET /api/team/artists strips
 * it (src/lib/api/redact.ts): every team member can already write any field
 * of any artist row through PATCH /api/team/artists, so handing them the
 * act's link grants nothing new. It is served only on this explicit,
 * per-artist, logged request, never in a list response, so the redaction rule
 * for lists stands.
 *
 * An existing token is reused, never rotated: rotating would silently break a
 * link the act may already hold.
 */

const bodySchema = z.object({ id: z.string().uuid() });

export async function POST(request: NextRequest) {
  const member = await getStockTeamMember();
  if (!member) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsedBody = await parseJsonBody(request);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = bodySchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', details: parsed.error.issues }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: artist, error } = await supabase
    .from('artists')
    .select('id, name, claim_token')
    .eq('id', parsed.data.id)
    .maybeSingle();
  if (error) return NextResponse.json({ error: 'Failed to load artist' }, { status: 500 });
  if (!artist) return NextResponse.json({ error: 'Artist not found' }, { status: 404 });

  let token: string = artist.claim_token || '';
  if (!token) {
    token = generateClaimToken();
    const { error: updateError } = await supabase
      .from('artists')
      .update({ claim_token: token })
      .eq('id', artist.id);
    if (updateError) return NextResponse.json({ error: 'Failed to make the link' }, { status: 500 });
  }

  await logActivity({
    actorId: member.memberId,
    entityType: 'artist',
    entityId: artist.id,
    action: 'edit_link',
    newValue: { name: artist.name, created: !artist.claim_token },
  });

  return NextResponse.json({ path: `/artist/${slugify(artist.name)}?token=${token}` });
}
