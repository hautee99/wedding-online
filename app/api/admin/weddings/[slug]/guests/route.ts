import { addGuests, readGuests, removeGuest } from '@/lib/guestLinksService';
import { readJson, withAdmin } from '@/lib/myApi';

export const runtime = 'nodejs';

interface Ctx { params: Promise<{ slug: string }> }

export const GET = (request: Request, { params }: Ctx) => withAdmin(request, async () => readGuests((await params).slug));
export const PUT = (request: Request, { params }: Ctx) => withAdmin(request, async () => addGuests((await params).slug, await readJson(request)));
export const DELETE = (request: Request, { params }: Ctx) => withAdmin(request, async () => removeGuest((await params).slug, await readJson(request)));
