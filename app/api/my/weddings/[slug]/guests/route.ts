import { addGuests, readGuests, removeGuest } from '@/lib/guestLinksService';
import { readJson, withOwner } from '@/lib/myApi';
import { assertOwner } from '@/lib/myWeddingService';

export const runtime = 'nodejs';

interface Ctx { params: Promise<{ slug: string }> }

export const GET = (request: Request, { params }: Ctx) => withOwner(request, async (user) => readGuests(await assertOwner(user.id, (await params).slug)));
export const PUT = (request: Request, { params }: Ctx) =>
  withOwner(request, async (user) => addGuests(await assertOwner(user.id, (await params).slug), await readJson(request)));
export const DELETE = (request: Request, { params }: Ctx) =>
  withOwner(request, async (user) => removeGuest(await assertOwner(user.id, (await params).slug), await readJson(request)));
