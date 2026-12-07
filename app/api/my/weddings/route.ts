import { readJson, withOwner } from '@/lib/myApi';
import { createMine, listMine } from '@/lib/myWeddingService';

export const runtime = 'nodejs';

export const GET = (request: Request) => withOwner(request, (user) => listMine(user.id));
export const POST = (request: Request) => withOwner(request, async (user) => ({ slug: await createMine(user.id, await readJson(request)) }));
