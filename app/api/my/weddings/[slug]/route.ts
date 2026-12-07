import { readJson, withOwner } from '@/lib/myApi';
import { readMine, saveMine } from '@/lib/myWeddingService';

export const runtime = 'nodejs';

interface Ctx { params: Promise<{ slug: string }> }

export const GET = (request: Request, { params }: Ctx) => withOwner(request, async (user) => readMine(user.id, (await params).slug));
export const PUT = (request: Request, { params }: Ctx) =>
  withOwner(request, async (user) => saveMine(user.id, (await params).slug, await readJson(request)));
