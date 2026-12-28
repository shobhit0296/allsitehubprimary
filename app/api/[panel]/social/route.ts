import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB, DEFAULT_SOCIAL_LINKS } from '@/lib/db';
import type { SocialLinks } from '@/lib/db';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

const NOT_FOUND = () => new NextResponse(null, { status: 404 });
const UNAUTHORIZED = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

type Params = { params: Promise<{ panel: string }> };

async function guard(req: NextRequest, params: Params['params']) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return NOT_FOUND();
  if (!isAdminRequest(req)) return UNAUTHORIZED();
  return null;
}

/* GET — get current social links (admin) */
export async function GET(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const db = await readDB();
  const social = db.socialLinks || { ...DEFAULT_SOCIAL_LINKS };
  return NextResponse.json(social);
}

/* PUT / POST — update social links (admin) */
export async function PUT(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const body = await req.json() as Partial<SocialLinks>;
  const db = await readDB();

  const current = db.socialLinks || { ...DEFAULT_SOCIAL_LINKS };

  const updated: SocialLinks = {
    telegram: typeof body.telegram === 'string' ? body.telegram.trim() : current.telegram,
    discord: typeof body.discord === 'string' ? body.discord.trim() : current.discord,
    reddit: typeof body.reddit === 'string' ? body.reddit.trim() : current.reddit,
    discordHelp: typeof body.discordHelp === 'string' ? body.discordHelp.trim() : (current.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp),
  };

  db.socialLinks = updated;
  await writeDB(db);

  try {
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/api/social');
    revalidatePath('/request');
    revalidatePath('/about');
    revalidatePath('/support');
    revalidatePath('/donate');
    revalidatePath('/benefits');
    revalidatePath('/how-we-review-websites');
  } catch {}

  return NextResponse.json({ success: true, socialLinks: updated });
}

export async function POST(req: NextRequest, context: Params) {
  return PUT(req, context);
}
